#!/usr/bin/env node

import chalk from 'chalk';
import { 
  loadThoughtsConfig, 
  saveThoughtsConfig, 
  getDefaultThoughtsRepo,
  getCurrentRepoPath,
  getRepoNameFromPath
} from '../thoughtsConfig.js';

function parseArgs(args) {
  const options = {
    force: false,
    configFile: null,
    directory: null,
    help: false
  };
  
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--force') {
      options.force = true;
    } else if (arg === '--config-file' && i + 1 < args.length) {
      options.configFile = args[++i];
    } else if (arg === '--directory' && i + 1 < args.length) {
      options.directory = args[++i];
    } else if (arg === '--help' || arg === '-h') {
      options.help = true;
    }
  }
  
  return options;
}

function showHelp() {
  console.log(`
${chalk.blue('thoughts init')} - Initialize thoughts for current repository

USAGE:
    thoughts init [OPTIONS]

OPTIONS:
    --force              Force reconfiguration even if already set up
    --config-file PATH   Path to config file
    --directory NAME     Specify the repository directory name (skips interactive prompt)
    --help, -h           Show this help message

EXAMPLES:
    thoughts init                      # Initialize with defaults
    thoughts init --force              # Force reinitialize 
    thoughts init --directory myproj   # Specify directory name
`);
}

async function initCommand(options) {
  try {
    console.log(chalk.blue('🧠 Initializing thoughts for current repository...'));
    
    // Check if already configured
    let config = loadThoughtsConfig(options);
    
    if (!config) {
      // Create default configuration
      const currentRepo = getCurrentRepoPath();
      const repoName = getRepoNameFromPath(currentRepo);
      const thoughtsRepo = getDefaultThoughtsRepo();
      
      config = {
        thoughtsRepo: thoughtsRepo,
        reposDir: 'repos',
        globalDir: 'global', 
        user: process.env.USER || process.env.USERNAME || 'user',
        repoMappings: {}
      };
      
      // Add current repo mapping
      const directoryName = options.directory || repoName;
      config.repoMappings[currentRepo] = directoryName;
      
      saveThoughtsConfig(config, options);
      
      console.log(chalk.green('✅ Thoughts configuration created!'));
      console.log(chalk.gray(`Repository: ${currentRepo}`));
      console.log(chalk.gray(`Mapped to: ${config.reposDir}/${directoryName}`));
      console.log(chalk.gray(`Thoughts repo: ${thoughtsRepo}`));
    } else {
      console.log(chalk.yellow('⚠️  Thoughts already configured.'));
      if (!options.force) {
        console.log('Use --force to reconfigure.');
        return;
      }
      console.log(chalk.blue('Reconfiguring due to --force flag...'));
    }
    
    console.log(chalk.green('✨ Thoughts initialization complete!'));
    console.log(chalk.gray('Run "thoughts status" to check the setup.'));
    
  } catch (error) {
    console.error(chalk.red(`Error during initialization: ${error.message}`));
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
  
  initCommand(options);
}

main();