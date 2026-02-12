/**
 * Dify Workflow API Client
 */

import fetch from 'node-fetch';

const DIFY_API_KEY = process.env.DIFY_API_KEY;
const DIFY_API_BASE = process.env.DIFY_API_BASE;

/**
 * Run a Dify workflow
 * @param {Object} config - Workflow configuration
 * @param {Object} config.inputs - Workflow input parameters
 * @param {boolean} config.stream - Enable streaming mode
 * @param {string} config.user - User identifier
 * @param {number} config.timeout - Timeout in seconds for blocking mode
 */
export async function runWorkflow(config) {
  const { inputs, stream, user, timeout } = config;
  const responseMode = stream ? 'streaming' : 'blocking';

  console.log(`Executing workflow in ${responseMode} mode...`);

  if (stream) {
    await runWorkflowStreaming(inputs, user);
  } else {
    await runWorkflowBlocking(inputs, user, timeout);
  }
}

/**
 * Run workflow in blocking mode
 */
async function runWorkflowBlocking(inputs, user, timeout = 100) {
  const url = `${DIFY_API_BASE}/workflows/run`;
  const timeoutMs = timeout * 1000;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${DIFY_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        inputs,
        response_mode: 'blocking',
        user,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`API request failed (${response.status}): ${error}`);
    }

    const result = await response.json();
    handleBlockingResult(result);

  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error(`Request timeout after ${timeout} seconds. Try using --stream for long-running workflows.`);
    }
    throw error;
  }
}

/**
 * Run workflow in streaming mode
 */
async function runWorkflowStreaming(inputs, user) {
  const url = `${DIFY_API_BASE}/workflows/run`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${DIFY_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        inputs,
        response_mode: 'streaming',
        user,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`API request failed (${response.status}): ${error}`);
    }

    // Handle Server-Sent Events
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6);
          if (data === '[DONE]') {
            console.log('\nWorkflow completed.');
            return;
          }

          try {
            const event = JSON.parse(data);
            handleStreamEvent(event);
          } catch (e) {
            // Ignore parsing errors for non-JSON lines
          }
        }
      }
    }

  } catch (error) {
    throw error;
  }
}

/**
 * Handle blocking mode result
 */
function handleBlockingResult(result) {
  console.log('\n--- Workflow Result ---');

  if (result.error) {
    console.error(`Error: ${result.error}`);
    console.error(`Message: ${result.message}`);
    process.exit(1);
  }

  console.log(`Status: ${result.status}`);
  console.log(`Run ID: ${result.workflow_run_id}`);

  if (result.outputs) {
    console.log('\nOutputs:');
    console.log(JSON.stringify(result.outputs, null, 2));
  }

  if (result.data && result.data.outputs) {
    console.log('\nData Outputs:');
    console.log(JSON.stringify(result.data.outputs, null, 2));
  }

  // Show execution metadata in verbose mode
  if (result.created_at) {
    console.log(`\nCreated: ${new Date(result.created_at * 1000).toISOString()}`);
  }
  if (result.finished_at) {
    const duration = result.finished_at - result.created_at;
    console.log(`Duration: ${duration}s`);
  }
}

/**
 * Handle streaming mode event
 */
function handleStreamEvent(event) {
  const eventType = event.event;

  if (eventType === 'workflow_started') {
    console.log('\n--- Workflow Started ---');
    console.log(`Run ID: ${event.workflow_run_id || event.task_id}`);
  }

  if (eventType === 'node_started') {
    const nodeType = event.data?.node_type || 'unknown';
    const nodeId = event.data?.node_id || 'unknown';
    console.log(`\n[Running] ${nodeType} (${nodeId})`);
  }

  if (eventType === 'node_finished') {
    const nodeType = event.data?.node_type || 'unknown';
    const status = event.data?.status || 'unknown';
    console.log(`[Done] ${nodeType} - ${status}`);
  }

  if (eventType === 'workflow_finished') {
    console.log('\n--- Workflow Finished ---');
    console.log(`Status: ${event.data?.status || 'unknown'}`);

    if (event.data?.outputs) {
      console.log('\nOutputs:');
      console.log(JSON.stringify(event.data.outputs, null, 2));
    }
  }

  if (eventType === 'error') {
    console.error(`\nError: ${event.message || 'Unknown error'}`);
    if (event.data) {
      console.error(JSON.stringify(event.data, null, 2));
    }
    process.exit(1);
  }
}

/**
 * Get workflow execution status
 * @param {string} runId - Workflow run ID
 * @param {boolean} verbose - Show detailed logs
 */
export async function getWorkflowStatus(runId, verbose = false) {
  const url = `${DIFY_API_BASE}/workflows/runs/${runId}`;

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${DIFY_API_KEY}`,
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`API request failed (${response.status}): ${error}`);
    }

    const result = await response.json();

    console.log('\n--- Workflow Status ---');
    console.log(`Run ID: ${result.id || result.workflow_run_id}`);
    console.log(`Status: ${result.status}`);
    console.log(`Created: ${result.created_at ? new Date(result.created_at * 1000).toISOString() : 'N/A'}`);

    if (result.finished_at) {
      console.log(`Finished: ${new Date(result.finished_at * 1000).toISOString()}`);
      const duration = result.finished_at - result.created_at;
      console.log(`Duration: ${duration}s`);
    }

    if (result.outputs) {
      console.log('\nOutputs:');
      console.log(JSON.stringify(result.outputs, null, 2));
    }

    if (result.error) {
      console.log('\nError:');
      console.log(JSON.stringify(result.error, null, 2));
    }

    if (verbose && result.steps) {
      console.log('\n--- Execution Steps ---');
      result.steps.forEach((step, index) => {
        console.log(`\n${index + 1}. ${step.node_type || step.node_id}`);
        console.log(`   Status: ${step.status}`);
        console.log(`   Started: ${step.started_at ? new Date(step.started_at * 1000).toISOString() : 'N/A'}`);
        if (step.finished_at) {
          console.log(`   Finished: ${new Date(step.finished_at * 1000).toISOString()}`);
          const duration = step.finished_at - step.started_at;
          console.log(`   Duration: ${duration}s`);
        }
        if (step.outputs) {
          console.log(`   Outputs: ${JSON.stringify(step.outputs, null, 2).split('\n').join('\n   ')}`);
        }
        if (step.error) {
          console.log(`   Error: ${JSON.stringify(step.error, null, 2).split('\n').join('\n   ')}`);
        }
      });
    }

  } catch (error) {
    throw error;
  }
}
