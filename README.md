# Dify Workflow Skill for OpenClaw

A skill for OpenClaw that enables execution of Dify workflows via API.

## Installation

### Option 1: Install to OpenClaw Global Skills

```bash
# Copy skill to OpenClaw skills directory
cp -r dify-workflow-skill ~/.openclaw/skills/dify-workflow
```

### Option 2: Use with ClawHub

```bash
# Create a .skill package (zip file)
cd dify-workflow-skill
zip -r dify-workflow.skill SKILL.md scripts/ package.json

# Install via ClawHub
clawhub install dify-workflow.skill
```

### Option 3: Manual Installation to Workspace

```bash
# Copy to your OpenClaw workspace skills directory
cp -r dify-workflow-skill /path/to/openclaw/workspace/skills/dify-workflow
```

## Setup

After installing the skill, install the npm package:

```bash
cd /path/to/dify-workflow-skill
npm install
npm link
```

Set required environment variables:

```bash
export DIFY_API_KEY="workflow-xxx"
export DIFY_API_BASE="https://api.dify.ai/v1"
export DIFY_USER="default-user"  # optional
```

For persistence, add to `~/.bashrc`, `~/.zshrc`, or `~/.profile`:

```bash
echo 'export DIFY_API_KEY="workflow-xxx"' >> ~/.zshrc
echo 'export DIFY_API_BASE="https://api.dify.ai/v1"' >> ~/.zshrc
```

## Usage

### Basic Usage in OpenClaw

The skill is automatically triggered when you ask to:
- Run a Dify workflow
- Execute a Dify workflow
- Use Dify for AI tasks

### Direct CLI Usage

```bash
# Run workflow
dify-workflow run --inputs '{"query": "Process this text"}'

# Run with streaming
dify-workflow run --inputs '{"query": "Long task"}' --stream

# Check status
dify-workflow status <run-id>
```

## API Reference

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DIFY_API_KEY` | Yes | Dify workflow API key |
| `DIFY_API_BASE` | Yes | Dify API base URL |
| `DIFY_USER` | No | Default user identifier |

### Commands

#### `run` - Execute Workflow

```bash
dify-workflow run --inputs <json> [options]
```

Options:
- `--inputs <json>` - Workflow inputs as JSON string (required)
- `--stream` - Enable streaming mode (default: blocking)
- `--user <id>` - User identifier
- `--timeout <sec>` - Timeout for blocking mode (default: 100s)

#### `status` - Get Workflow Status

```bash
dify-workflow status <run-id> [options]
```

Options:
- `--verbose` - Show detailed execution logs

## Examples

### Text Processing

```bash
dify-workflow run --inputs '{"text": "Summarize this document"}'
```

### Data Analysis

```bash
dify-workflow run --inputs '{"query": "Analyze the data", "data": "path/to/data.json"}'
```

### Content Generation

```bash
dify-workflow run --inputs '{"prompt": "Write a blog post about AI", "tone": "professional"}'
```

### Long-Running Workflows

```bash
dify-workflow run --inputs '{"task": "Generate comprehensive report"}' --stream
```

## Troubleshooting

### "Missing required environment variables"

Set `DIFY_API_KEY` and `DIFY_API_BASE` environment variables.

### "Request timeout"

Use `--stream` flag for workflows that take longer than 100 seconds.

### "Invalid JSON format for inputs"

Ensure inputs are properly formatted JSON:
```bash
# Correct
dify-workflow run --inputs '{"key": "value"}'

# Incorrect
dify-workflow run --inputs '{key: value}'
```

## Resources

- [Dify Documentation](https://docs.dify.ai)
- [Dify Workflow API](https://docs.dify.ai/api-reference/workflow-execution/execute-workflow)
- [OpenClaw Documentation](https://docs.openclaw.ai)

## License

MIT
