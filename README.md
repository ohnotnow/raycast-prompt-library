# Prompt Library

Quick access to your LLM prompt library from Raycast.

A [Raycast](https://www.raycast.com/) extension that lets you quickly search, preview, and copy prompts from your markdown files - perfect for managing prompts stored in an Obsidian vault or any local folder.

## Features

- **Search prompts** - Quickly filter through your prompt library by filename
- **Preview snippets** - See the first line of each prompt in the list
- **One-click copy** - Copy the full prompt to your clipboard instantly
- **Append context** - Add extra text/context before copying (great for including specific requirements)
- **Obsidian integration** - Open any prompt directly in Obsidian for editing
- **Configurable directory** - Point to any folder containing your markdown prompts

## Installation

### From Source

```bash
# Clone the repository
git clone https://github.com/ohnotnow/raycast-prompt-library.git

# Navigate to the directory
cd raycast-prompt-library

# Install dependencies
npm install

# Build and import to Raycast
npm run dev
```

This will open Raycast and prompt you to import the extension.

## Configuration

After installation, configure the extension in Raycast Preferences:

| Preference | Description | Default |
|------------|-------------|---------|
| Prompts Directory | Path to the folder containing your `.md` prompt files | `~/Documents/Obsidian Vault/Prompts/` |

## Usage

1. Open Raycast and search for "Prompts"
2. Browse or search your prompt library
3. Select a prompt and choose an action:

| Action | Shortcut | Description |
|--------|----------|-------------|
| Copy Prompt | `Enter` | Copy the prompt content to clipboard |
| Append Text and Copy | `Cmd+Shift+C` | Add extra context before copying |
| Open in Obsidian | - | Open the file in Obsidian |
| Open Prompt File | - | Open the file in your default editor |
| Refresh | `Cmd+R` | Reload the prompt list |

### Adding Context

The "Append Text and Copy" action is useful when you want to include additional context with your prompt. For example, you might have a code review prompt and want to append the specific code you want reviewed.

## Prompt File Format

The extension reads all `.md` (markdown) files from your configured directory. Each file represents one prompt:

```
prompts/
├── code-review.md
├── explain-concept.md
├── refactor-code.md
└── write-tests.md
```

The filename (without extension) becomes the prompt title shown in Raycast.

## Development

```bash
# Development mode with hot reload
npm run dev

# Build the extension
npm run build

# Lint the code
npm run lint

# Fix lint issues
npm run fix-lint
```

## License

MIT License - see [LICENSE](LICENSE) for details.

## Author

[ohnotnow](https://github.com/ohnotnow)
