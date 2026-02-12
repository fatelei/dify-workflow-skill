#!/usr/bin/env node

/**
 * Dify Workflow CLI
 * Execute Dify workflows via API
 */

import { runWorkflow } from './index.js';
import { getWorkflowStatus } from './index.js';

const args = process.argv.slice(2);

function showHelp() {
  console.log(`
Dify Workflow CLI - Execute Dify workflows via API

Usage:
  dify-workflow run [options]
  dify-workflow status <run-id> [options]

Commands:
  run                 Execute a workflow
  status              Get workflow execution status

Options for "run":
  --inputs <json>     Workflow inputs as JSON string (required)
  --stream            Enable streaming mode (default: blocking)
  --user <id>         User identifier (default: DIFY_USER env var or "default-user")
  --timeout <sec>     Timeout for blocking mode in seconds (default: 100)

Options for "status":
  --verbose           Show detailed execution logs

Environment Variables:
  DIFY_API_KEY        Dify API key (required)
  DIFY_API_BASE       Dify API base URL, e.g., https://api.dify.ai/v1 (required)
  DIFY_USER           Default user identifier (optional)

Examples:
  # Run workflow with blocking mode
  dify-workflow run --inputs '{"query": "Hello"}'

  # Run with streaming
  dify-workflow run --inputs '{"query": "Hello"}' --stream

  # Check workflow status
  dify-workflow status abc123-def456

  # Custom user and timeout
  dify-workflow run --inputs '{"query": "Analyze"}' --user "user-123" --timeout 120
`);
}

function parseArgs(args) {
  const options = {};
  const positional = [];

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg.startsWith('--')) {
      const key = arg.slice(2);
      if (i + 1 < args.length && !args[i + 1].startsWith('--')) {
        options[key] = args[i + 1];
        i++;
      } else {
        options[key] = true;
      }
    } else {
      positional.push(arg);
    }
  }

  return { options, positional };
}

function validateEnv() {
  const errors = [];

  if (!process.env.DIFY_API_KEY) {
    errors.push('DIFY_API_KEY environment variable is required');
  }
  if (!process.env.DIFY_API_BASE) {
    errors.push('DIFY_API_BASE environment variable is required');
  }

  return errors;
}

async function main() {
  if (args.length === 0 || args[0] === 'help' || args[0] === '--help' || args[0] === '-h') {
    showHelp();
    process.exit(0);
  }

  const envErrors = validateEnv();
  if (envErrors.length > 0) {
    console.error('Error: Missing required environment variables:');
    envErrors.forEach(err => console.error(`  - ${err}`));
    console.error('\nSet them before running:');
    console.error('  export DIFY_API_KEY="workflow-xxx"');
    console.error('  export DIFY_API_BASE="https://api.dify.ai/v1"');
    process.exit(1);
  }

  const { options, positional } = parseArgs(args);
  const command = positional[0];

  try {
    if (command === 'run') {
      if (!options.inputs) {
        console.error('Error: --inputs is required');
        console.error('Example: --inputs \'{"query": "Hello"}\'');
        process.exit(1);
      }

      let inputs;
      try {
        inputs = JSON.parse(options.inputs);
      } catch (e) {
        console.error('Error: Invalid JSON format for inputs');
        console.error(`Got: ${options.inputs}`);
        process.exit(1);
      }

      const config = {
        inputs,
        stream: !!options.stream,
        user: options.user || process.env.DIFY_USER || 'default-user',
        timeout: options.timeout ? parseInt(options.timeout, 10) : 100
      };

      await runWorkflow(config);

    } else if (command === 'status') {
      const runId = positional[1];
      if (!runId) {
        console.error('Error: Run ID is required');
        console.error('Usage: dify-workflow status <run-id>');
        process.exit(1);
      }

      await getWorkflowStatus(runId, options.verbose);

    } else {
      console.error(`Error: Unknown command "${command}"`);
      console.error('Run "dify-workflow help" for usage information');
      process.exit(1);
    }
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
}

main();
