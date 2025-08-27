# Thoughts CLI

A standalone CLI tool for HumanLayer thoughts management using [fx](https://github.com/antonmedv/fx) and [just](https://github.com/casey/just).

## Overview

This tool was separated from the HumanLayer CLI to provide a focused, lightweight solution for managing developer thoughts and notes. It uses:

- **`just`** - Command runner for orchestrating operations
- **`fx`** - JSON processor for configuration management and data visualization
- **Node.js** - Core logic and file operations

## Installation

### Prerequisites

1. **Install just** (command runner):
   ```bash
   cargo install just
   # or on macOS: brew install just
   ```

2. **Install fx** (JSON processor):
   ```bash
   npm install -g fx
   ```

3. **Install thoughts CLI**:
   ```bash
   cd thoughts-cli
   npm install
   chmod +x bin/thoughts
   # Optionally add to PATH or create symlink
   ```

## Usage

### Basic Commands

```bash
# Initialize thoughts for current repository
./bin/thoughts init

# Check status of thoughts setup
./bin/thoughts status

# View configuration
./bin/thoughts config

# View configuration as pretty JSON (uses fx)
./bin/thoughts config-json

# Edit configuration in $EDITOR
./bin/thoughts config-edit

# Show help
./bin/thoughts help
```

### Advanced Commands

```bash
# Quick setup with specific name
./bin/thoughts quick-setup myproject

# Validate configuration format
./bin/thoughts validate-config

# Show configuration with masked sensitive values
./bin/thoughts config-safe

# List all configured repositories
./bin/thoughts list-repos

# Show tool versions
./bin/thoughts versions
```

### Just Integration

You can also run commands directly with `just`:

```bash
cd thoughts-cli

# List all available recipes
just --list

# Run commands directly
just init --force
just config-json
just status
```

## Configuration

The thoughts CLI uses the same configuration as HumanLayer, stored in `~/.humanlayer/config.json`:

```json
{
  "thoughts": {
    "thoughtsRepo": "~/thoughts",
    "reposDir": "repos", 
    "globalDir": "global",
    "user": "your-username",
    "repoMappings": {
      "/path/to/repo": "repo-name"
    }
  }
}
```

## Directory Structure

After initialization, your thoughts are organized as:

```
~/thoughts/                    # Main thoughts repository
├── repos/                     # Repository-specific thoughts
│   └── project-name/
│       ├── your-user/         # Your notes for this project
│       ├── shared/            # Team notes for this project
│       └── README.md
├── global/                    # Cross-repository thoughts
│   ├── your-user/             # Your global notes
│   ├── shared/                # Team global notes
│   └── README.md
└── .git/                      # Git repository for version control
```

## Features

### JSON Processing with fx

The CLI leverages `fx` for powerful JSON manipulation:

- Pretty-print configuration: `thoughts config-json`
- Mask sensitive values: `thoughts config-safe`
- Validate JSON format: `thoughts validate-config`

### Command Orchestration with just

Commands are organized in `justfile` with:

- Descriptive help text
- Consistent error handling
- Modular command structure
- Easy customization

### Standalone Operation

- No dependency on HumanLayer CLI
- Works with existing HumanLayer configuration
- Lightweight and focused
- Easy to integrate into workflows

## Development

### Adding New Commands

1. Create command script in `src/commands/`:
   ```bash
   touch src/commands/newcommand.js
   chmod +x src/commands/newcommand.js
   ```

2. Add recipe to `justfile`:
   ```just
   # Description of new command
   newcommand *args:
       @echo "🔧 Running new command..."
       @node src/commands/newcommand.js {{ args }}
   ```

3. Test the command:
   ```bash
   ./bin/thoughts newcommand --help
   ```

### Utilities

Available utility files:

- `src/thoughtsConfig.js` - Configuration management
- `src/commands/` - Individual command implementations

## Examples

### Initialize and Check Status

```bash
# Set up thoughts for current repository
./bin/thoughts init

# Check what was created
./bin/thoughts status

# View the configuration
./bin/thoughts config-json | fx
```

### Working with Configuration

```bash
# View current config
./bin/thoughts config

# Edit config in your editor
./bin/thoughts config-edit

# Validate config format
./bin/thoughts validate-config

# Show config with sensitive values masked
./bin/thoughts config-safe
```

## Migration from HumanLayer CLI

If you were using `humanlayer thoughts` commands, simply replace:

```bash
# Old
humanlayer thoughts init
humanlayer thoughts status  
humanlayer thoughts config --json

# New  
thoughts init
thoughts status
thoughts config-json
```

The configuration and data remain compatible.

## Troubleshooting

### Command Not Found

Ensure `just` and `fx` are installed and in your PATH:

```bash
just --version
fx --version
```

### Configuration Issues

Validate your configuration:

```bash
./bin/thoughts validate-config
```

Check configuration location:

```bash
./bin/thoughts config | grep "Config file"
```

### Permission Issues

Make sure the binary is executable:

```bash
chmod +x bin/thoughts
```

For development, ensure command scripts are executable:

```bash
chmod +x src/commands/*.js
```

## License

Apache-2.0 - Same as HumanLayer project.