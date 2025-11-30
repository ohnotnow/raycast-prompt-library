import {
  Action,
  ActionPanel,
  Clipboard,
  closeMainWindow,
  Form,
  Icon,
  List,
  Toast,
  getPreferenceValues,
  showToast,
  useNavigation,
} from "@raycast/api";
import { usePromise } from "@raycast/utils";
import fs from "fs/promises";
import os from "os";
import path from "path";

const DEFAULT_PROMPTS_DIRECTORY = "~/Documents/Obsidian Vault/Prompts/";

export default function Command() {
  const preferences = getPreferenceValues<Preferences>();
  const promptsDirectory = expandTilde(preferences.promptsDirectory || DEFAULT_PROMPTS_DIRECTORY);
  const { data, isLoading, error, revalidate } = usePromise(loadPrompts, [promptsDirectory]);

  return (
    <List
      isLoading={isLoading}
      searchBarPlaceholder="Search prompts by filename"
      searchBarAccessory={
        <List.Dropdown tooltip="Prompts Folder" defaultValue={promptsDirectory}>
          <List.Dropdown.Item title={promptsDirectory} value={promptsDirectory} />
        </List.Dropdown>
      }
    >
      {error ? (
        <List.EmptyView title="Unable to load prompts" description={error instanceof Error ? error.message : `${error}`} />
      ) : (
        data?.map((prompt) => <PromptListItem key={prompt.path} prompt={prompt} onRefresh={revalidate} />)
      )}
      {!error && data && data.length === 0 && (
        <List.EmptyView
          icon={Icon.ExclamationMark}
          title="No prompts found"
          description="Add .md files to your prompts directory or update the preference."
        />
      )}
    </List>
  );
}

function PromptListItem({ prompt, onRefresh }: { prompt: PromptFile; onRefresh: () => void }) {
  const { push } = useNavigation();

  return (
    <List.Item
      title={prompt.name}
      subtitle={prompt.preview}
      accessories={[{ text: prompt.filename }]}
      actions={
        <ActionPanel>
          <Action title="Copy Prompt" icon={Icon.Clipboard} onAction={() => copyPrompt(prompt)} />
          <Action
            title="Append Text and Copy"
            icon={Icon.Text}
            shortcut={{ modifiers: ["cmd", "shift"], key: "c" }}
            onAction={() => push(<AppendForm prompt={prompt} />)}
          />
          <Action.OpenInBrowser title="Open in Obsidian" icon={Icon.AppWindow} url={toObsidianURI(prompt.path)} />
          <Action.Open icon={Icon.Folder} title="Open Prompt File" target={prompt.path} />
          <ActionPanel.Section>
            <Action
              title="Refresh"
              icon={Icon.ArrowClockwise}
              shortcut={{ modifiers: ["cmd"], key: "r" }}
              onAction={onRefresh}
            />
          </ActionPanel.Section>
        </ActionPanel>
      }
    />
  );
}

function AppendForm({ prompt }: { prompt: PromptFile }) {
  const { pop } = useNavigation();

  async function handleSubmit(values: { extraText?: string }) {
    await copyPrompt(prompt, values.extraText);
    pop();
  }

  return (
    <Form
      navigationTitle={`Append to ${prompt.name}`}
      actions={
        <ActionPanel>
          <Action.SubmitForm title="Append and Copy" onSubmit={handleSubmit} />
        </ActionPanel>
      }
    >
      <Form.TextArea id="extraText" title="Additional text" placeholder="Add context to append to the prompt" />
    </Form>
  );
}

async function copyPrompt(prompt: PromptFile, extraText?: string) {
  try {
    const content = await fs.readFile(prompt.path, "utf8");
    const combined = extraText && extraText.trim().length > 0 ? `${content.trimEnd()}\n\n${extraText}` : content;
    await Clipboard.copy(combined);
    await showToast(Toast.Style.Success, "Copied to clipboard", prompt.name);
    await closeMainWindow();
  } catch (error) {
    await showToast(Toast.Style.Failure, "Failed to copy prompt", error instanceof Error ? error.message : `${error}`);
  }
}

async function loadPrompts(promptsDirectory: string): Promise<PromptFile[]> {
  const normalizedPath = promptsDirectory.trim();
  const entries = await fs.readdir(normalizedPath, { withFileTypes: true });
  const files = entries.filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith(".md"));

  const prompts = await Promise.all(
    files.map(async (file) => {
      const fullPath = path.join(normalizedPath, file.name);
      const preview = await readFirstNonEmptyLine(fullPath);
      return {
        name: path.basename(file.name, path.extname(file.name)),
        filename: file.name,
        path: fullPath,
        preview,
      };
    }),
  );

  return prompts.sort((a, b) => a.name.localeCompare(b.name));
}

async function readFirstNonEmptyLine(filePath: string) {
  try {
    const content = await fs.readFile(filePath, "utf8");
    const first = content.split(/\r?\n/).find((line) => line.trim().length > 0);
    return first ?? "";
  } catch {
    return "";
  }
}

function expandTilde(inputPath: string) {
  if (inputPath.startsWith("~")) {
    return path.join(os.homedir(), inputPath.slice(1));
  }
  return inputPath;
}

function toObsidianURI(filePath: string) {
  return `obsidian://open?path=${encodeURIComponent(filePath)}`;
}

type Preferences = {
  promptsDirectory: string;
};

type PromptFile = {
  name: string;
  filename: string;
  path: string;
  preview: string;
};
