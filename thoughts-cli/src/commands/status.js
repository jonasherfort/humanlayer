#!/usr/bin/env node

import chalk from 'chalk';
import fs from 'fs';
import path from 'path';
import { 
  loadThoughtsConfig, 
  getCurrentRepoPath,
  getRepoThoughtsPath,
  getGlobalThoughtsPath,
  expandPath
} from '../thoughtsConfig.js';

function parseArgs(args) {
  const options = {
    configFile: null,
    help: false
  };
  
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--config-file' && i + 1 < args.length) {
      options.configFile = args[++i];
    } else if (arg === '--help' || arg === '-h') {
      options.help = true;
    }
  }
  
  return options;
}

function showHelp() {
  console.log(`
${chalk.blue('thoughts status')} - Show status of thoughts repository

USAGE:
    thoughts status [OPTIONS]

OPTIONS:
    --config-file PATH  Use a specific config file
    --help, -h          Show this help message

EXAMPLES:
    thoughts status               # Show current status
    thoughts status --config-file custom.json
`);
}

function checkPathExists(path) {
  return fs.existsSync(path);
}

function getDirectoryInfo(path) {
  if (!fs.existsSync(path)) {
    return { exists: false };
  }
  
  try {
    const stats = fs.statSync(path);
    const files = fs.readdirSync(path);
    return {
      exists: true,
      isDirectory: stats.isDirectory(),
      fileCount: files.length,
      files: files.slice(0, 5) // Show first 5 files
    };
  } catch (error) {
    return { exists: false, error: error.message };
  }
}

async function statusCommand(options) {
  try {
    console.log(chalk.blue('📊 Thoughts Repository Status'));
    console.log(chalk.gray('='.repeat(50)));
    console.log('');
    
    // Load configuration
    const config = loadThoughtsConfig(options);
    
    if (!config) {
      console.log(chalk.red('❌ No thoughts configuration found.'));
      console.log('');
      console.log(chalk.yellow('To get started:'));
      console.log('  thoughts init    # Initialize thoughts for this repository');
      return;
    }
    
    console.log(chalk.yellow('Configuration:'));
    console.log(`  User: ${chalk.cyan(config.user)}`);
    console.log(`  Thoughts repository: ${chalk.cyan(config.thoughtsRepo)}`);
    console.log('');
    
    // Check thoughts repository
    const thoughtsRepoPath = expandPath(config.thoughtsRepo);
    const thoughtsRepoInfo = getDirectoryInfo(thoughtsRepoPath);
    
    console.log(chalk.yellow('Thoughts Repository:'));
    if (thoughtsRepoInfo.exists) {
      console.log(`  ${chalk.green('✓')} Repository exists: ${chalk.cyan(thoughtsRepoPath)}`);
      console.log(`  ${chalk.gray('Files:')} ${thoughtsRepoInfo.fileCount} items`);
    } else {
      console.log(`  ${chalk.red('❌')} Repository not found: ${chalk.cyan(thoughtsRepoPath)}`);
    }
    console.log('');
    
    // Check current repository status
    const currentRepo = getCurrentRepoPath();
    const repoMapping = config.repoMappings[currentRepo];
    
    console.log(chalk.yellow('Current Repository:'));
    console.log(`  Path: ${chalk.cyan(currentRepo)}`);
    
    if (repoMapping) {
      console.log(`  ${chalk.green('✓')} Mapped to: ${chalk.cyan(`${config.reposDir}/${repoMapping}`)}`);
      
      // Check repo thoughts directory
      const repoThoughtsPath = getRepoThoughtsPath(config.thoughtsRepo, config.reposDir, repoMapping);
      const repoThoughtsInfo = getDirectoryInfo(repoThoughtsPath);
      
      if (repoThoughtsInfo.exists) {
        console.log(`  ${chalk.green('✓')} Thoughts directory exists`);
        
        // Check user directory
        const userPath = path.join(repoThoughtsPath, config.user);
        const userInfo = getDirectoryInfo(userPath);
        
        if (userInfo.exists) {
          console.log(`  ${chalk.green('✓')} Your directory: ${chalk.cyan(`${config.user}/`)} (${userInfo.fileCount} files)`);
        } else {
          console.log(`  ${chalk.yellow('⚠️ ')} Your directory not found: ${chalk.cyan(`${config.user}/`)}`);
        }
        
        // Check shared directory
        const sharedPath = path.join(repoThoughtsPath, 'shared');
        const sharedInfo = getDirectoryInfo(sharedPath);
        
        if (sharedInfo.exists) {
          console.log(`  ${chalk.green('✓')} Shared directory: ${chalk.cyan('shared/')} (${sharedInfo.fileCount} files)`);
        } else {
          console.log(`  ${chalk.yellow('⚠️ ')} Shared directory not found: ${chalk.cyan('shared/')}`);
        }
        
      } else {
        console.log(`  ${chalk.red('❌')} Thoughts directory not found: ${chalk.cyan(repoThoughtsPath)}`);
        console.log(`       Run ${chalk.blue('thoughts init --force')} to recreate`);
      }
    } else {
      console.log(`  ${chalk.red('❌')} Repository not mapped to thoughts`);
      console.log(`       Run ${chalk.blue('thoughts init')} to set up`);
    }
    console.log('');
    
    // Check global thoughts
    const globalPath = getGlobalThoughtsPath(config.thoughtsRepo, config.globalDir);
    const globalInfo = getDirectoryInfo(globalPath);
    
    console.log(chalk.yellow('Global Thoughts:'));
    if (globalInfo.exists) {
      console.log(`  ${chalk.green('✓')} Global directory exists`);
      
      const globalUserPath = path.join(globalPath, config.user);
      const globalUserInfo = getDirectoryInfo(globalUserPath);
      
      if (globalUserInfo.exists) {
        console.log(`  ${chalk.green('✓')} Your global directory: ${chalk.cyan(`${config.user}/`)} (${globalUserInfo.fileCount} files)`);
      } else {
        console.log(`  ${chalk.yellow('⚠️ ')} Your global directory not found`);
      }
    } else {
      console.log(`  ${chalk.red('❌')} Global directory not found: ${chalk.cyan(globalPath)}`);
    }
    
    console.log('');
    console.log(chalk.gray('To view or edit configuration: thoughts config'));
    console.log(chalk.gray('To view configuration as JSON: thoughts config-json'));
    
  } catch (error) {
    console.error(chalk.red(`Error checking status: ${error.message}`));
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
  
  statusCommand(options);
}

main();