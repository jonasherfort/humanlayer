#!/usr/bin/env node

import { spawn } from 'child_process';
import chalk from 'chalk';
import { loadThoughtsConfig, getDefaultConfigPath } from '../thoughtsConfig.js';

function parseArgs(args) {
  const options = {
    edit: false,
    json: false,
    configFile: null,
    help: false
  };
  
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--edit') {
      options.edit = true;
    } else if (arg === '--json') {
      options.json = true;
    } else if (arg === '--config-file' && i + 1 < args.length) {
      options.configFile = args[++i];
    } else if (arg === '--help' || arg === '-h') {
      options.help = true;
    }
  }
  
  return options;
}

function showHelp() {
  console.log(`
${chalk.blue('thoughts config')} - View or edit thoughts configuration

USAGE:
    thoughts config [OPTIONS]

OPTIONS:
    --edit              Open configuration in editor
    --json              Output configuration as JSON
    --config-file PATH  Use a specific config file
    --help, -h          Show this help message

EXAMPLES:
    thoughts config              # Show current configuration
    thoughts config --json       # Show configuration as JSON
    thoughts config --edit       # Edit configuration in $EDITOR
    thoughts config-json         # Pretty-print JSON (uses fx)
    thoughts config-safe         # Show with masked sensitive values
`);
}

async function configCommand(options) {
  try {
    const configPath = options.configFile || getDefaultConfigPath();

    // Handle edit mode
    if (options.edit) {
      const editor = process.env.EDITOR || 'vi';
      spawn(editor, [configPath], { stdio: 'inherit' });
      return;
    }

    // Load configuration
    const config = loadThoughtsConfig(options);

    if (!config) {
      console.error(chalk.red('No thoughts configuration found.'));
      console.error('Run "thoughts init" to create one.');
      process.exit(1);
    }

    // Handle JSON output
    if (options.json) {
      console.log(JSON.stringify(config, null, 2));
      return;
    }

    // Display configuration
    console.log(chalk.blue('Thoughts Configuration'));
    console.log(chalk.gray('='.repeat(50)));
    console.log('');

    console.log(chalk.yellow('Settings:'));
    console.log(`  Config file: ${chalk.cyan(configPath)}`);
    console.log(`  Thoughts repository: ${chalk.cyan(config.thoughtsRepo)}`);
    console.log(`  Repos directory: ${chalk.cyan(config.reposDir)}`);
    console.log(`  Global directory: ${chalk.cyan(config.globalDir)}`);
    console.log(`  User: ${chalk.cyan(config.user)}`);
    console.log('');

    console.log(chalk.yellow('Repository Mappings:'));
    const mappings = Object.entries(config.repoMappings);

    if (mappings.length === 0) {
      console.log(chalk.gray('  No repositories mapped yet'));
    } else {
      mappings.forEach(([repo, thoughtsDir]) => {
        console.log(`  ${chalk.cyan(repo)}`);
        console.log(`    → ${chalk.green(`${config.reposDir}/${thoughtsDir}`)}`);
      });
    }

    console.log('');
    console.log(chalk.gray('To edit configuration, run: thoughts config --edit'));
  } catch (error) {
    console.error(chalk.red(`Error showing thoughts config: ${error}`));
    process.exit(1);
  }
}

function main() {
  const args = process.argv.slice(2);
  const options = parseArgs(args);
  
  if (options.help) {
    showHelp();
    return;
  }
  
  configCommand(options);
}

main();