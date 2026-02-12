---
name: dify-workflow
description: Execute Dify workflows via API. Use when the user asks to run, trigger, or execute a Dify workflow, or use Dify for AI workflow automation tasks including text processing, RAG, content generation, data analysis, document processing, or any Dify-powered workflows.
metadata:
  {
    "openclaw": {
      "emoji": "🔄",
      "requires": { "bins": ["node"], "env": ["DIFY_API_KEY", "DIFY_API_BASE"] },
      "install": [
        {
          "id": "npm",
          "kind": "node",
          "package": "dify-workflow-cli",
          "bins": ["dify-workflow"],
          "label": "Install dify-workflow CLI (npm)"
        }
      ]
    }
  }
---

# Dify Workflow

Execute Dify workflows through the command-line interface.

## Quick Start

```bash
# Run a workflow in blocking mode
dify-workflow run --inputs '{"query": "Hello"}'

# Run with streaming output
dify-workflow run --inputs '{"query": "Hello"}' --stream

# Get workflow run status
dify-workflow status <run-id>
```

## Configuration

Set required environment variables:

```bash
# Required: Dify API Key
export DIFY_API_KEY="workflow-xxx"

# Required: Dify API Base URL
export DIFY_API_BASE="https://api.dify.ai/v1"

# Optional: Default user identifier
export DIFY_USER="default-user"
```

## Usage Examples

### Basic Workflow Execution

```bash
# Simple text processing
dify-workflow run --inputs '{"text": "Process this"}'

# With multiple inputs
dify-workflow run --inputs '{"query": "Analyze data", "format": "json"}'
```

### Streaming Mode

```bash
# Real-time output for long-running workflows
dify-workflow run --inputs '{"query": "Long task"}' --stream
```

### Check Workflow Status

```bash
# Get execution details
dify-workflow status abc123-def456

# Get detailed logs
dify-workflow status abc123-def456 --verbose
```

### Advanced Options

```bash
# Custom user identifier
dify-workflow run --inputs '{"query": "Hello"}' --user "user-123"

# Timeout for blocking mode (seconds)
dify-workflow run --inputs '{"query": "Hello"}' --timeout 120
```

## Response Modes

- **blocking**: Waits for completion, returns final result (default, max 100s)
- **streaming**: Real-time Server-Sent Events, better for long workflows

## Error Handling

The CLI provides clear error messages for:
- Missing API credentials
- Invalid input format
- Workflow execution failures
- Timeout errors

## Tips

- Use `--stream` for workflows that may take longer than 100 seconds
- Always set `DIFY_API_KEY` and `DIFY_API_BASE` before running
- Use JSON format for inputs: `'{"key": "value"}'`
