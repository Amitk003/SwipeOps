/**
 * MCP Bridge for SwipeOps
 *
 * Connects to the platform, fetches tickets, and executes tool calls
 * for swipe actions. Handles retries, rate limits, and graceful fallback.
 */

export const GESTURE_ROUTES = {
  right: {
    server: 'atlassian_rovo_mcp',
    tool: 'update_issue',
    actionLabel: 'Assign and Move to Sprint',
    formatArgs: (ticket) => ({
      issueId: ticket.id,
      fields: {
        status: 'Selected for Development',
        assignee: 'current_user',
      },
    }),
  },
  left: {
    server: 'github_mcp',
    tool: 'close_issue',
    actionLabel: 'Close Stale Issue or PR',
    formatArgs: (ticket) => ({
      issueNumber: parseInt(ticket.id.split('-').pop(), 10) || ticket.id,
      comment: 'Closed via SwipeOps due to inactivity of 30+ days.',
    }),
  },
  up: {
    server: 'slack_mcp',
    tool: 'send_message',
    actionLabel: 'Escalate to Slack',
    formatArgs: (ticket) => ({
      channel: '#engineering-triage',
      text: [
        '*Incident Escalation* via SwipeOps:',
        '*' + ticket.title + '*',
        'URL: ' + ticket.url,
        'Summary:',
        '- ' + ticket.summary.join('\n- '),
      ].join('\n'),
    }),
  },
};

const RETRY_BASE_DELAY = 1000;
const RETRY_MAX_DELAY = 8000;
const MAX_RETRIES = 3;

export const ConnectionState = {
  DISCONNECTED: 'disconnected',
  CONNECTING: 'connecting',
  CONNECTED: 'connected',
  FAILED: 'failed',
};

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function calculateBackoff(attempt) {
  const ms = Math.min(RETRY_BASE_DELAY * Math.pow(2, attempt), RETRY_MAX_DELAY);
  return ms + Math.random() * 500;
}

function isRateLimitError(error) {
  return (
    error &&
    (error.code === 429 ||
      (error.message && error.message.includes('Rate Limit')))
  );
}

function isRetryableError(error) {
  if (!error) return false;
  if (isRateLimitError(error)) return true;
  const msg = (error.message || '').toLowerCase();
  return (
    msg.includes('timeout') ||
    msg.includes('network') ||
    msg.includes('econnrefused') ||
    msg.includes('econnreset') ||
    msg.includes('etimedout') ||
    msg.includes('5')
  );
}

/**
 * Creates and connects an App instance with retry logic.
 *
 * @param {Function} [onStateChange] - Called whenever connection state changes
 * @returns {Promise<Object>} The connected App instance
 */
export async function createApp(onStateChange) {
  let appInstance = null;

  function setState(state) {
    if (typeof onStateChange === 'function') {
      onStateChange(state);
    }
  }

  setState(ConnectionState.CONNECTING);

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const { App } = await import('@modelcontextprotocol/ext-apps');
      appInstance = new App();
      await appInstance.connect();
      setState(ConnectionState.CONNECTED);
      return appInstance;
    } catch (err) {
      const isLast = attempt === MAX_RETRIES;
      console.warn(
        'MCP connect attempt ' + (attempt + 1) + '/' + (MAX_RETRIES + 1) + ' failed:',
        err.message || err
      );
      if (isLast) {
        setState(ConnectionState.FAILED);
        throw err;
      }
      await delay(calculateBackoff(attempt));
    }
  }

  setState(ConnectionState.FAILED);
  throw new Error('Could not connect to MCP platform');
}

/**
 * Calls an MCP tool with retry for transient failures.
 * Calls onCooldown() if the upstream returns a rate limit error (HTTP 429).
 *
 * @param {Object} appInstance
 * @param {Object} ticket
 * @param {'right'|'left'|'up'} direction
 * @param {Object} [options]
 * @param {Function} [options.onCooldown]
 * @param {Function} [options.onRetry]
 * @returns {Promise<Object>}
 */
export async function executeGestureTool(
  appInstance,
  ticket,
  direction,
  options = {}
) {
  const route = GESTURE_ROUTES[direction];
  if (!route) {
    throw new Error('Unsupported gesture direction: ' + direction);
  }

  if (!appInstance || typeof appInstance.callServerTool !== 'function') {
    console.log(
      '[MOCK] ' +
        direction.toUpperCase() +
        ' ' +
        route.server +
        '/' +
        route.tool +
        ' -> ' +
        ticket.id
    );
    return { status: 'mocked', direction, ticketId: ticket.id };
  }

  let lastError = null;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const args = route.formatArgs(ticket);
      return await appInstance.callServerTool(route.server, route.tool, args);
    } catch (error) {
      lastError = error;

      if (isRateLimitError(error)) {
        if (typeof options.onCooldown === 'function') {
          options.onCooldown();
        }
        throw error;
      }

      if (isRetryableError(error) && attempt < MAX_RETRIES) {
        const backoff = calculateBackoff(attempt);
        if (typeof options.onRetry === 'function') {
          options.onRetry(attempt + 1, MAX_RETRIES, backoff);
        }
        await delay(backoff);
        continue;
      }

      throw error;
    }
  }

  throw lastError || new Error('Tool execution failed');
}

/**
 * Sends a session summary back to the conversation.
 *
 * @param {Object} appInstance
 * @param {string} message
 * @returns {Promise<boolean>} Whether the message was sent
 */
export async function sendSessionSummary(appInstance, message) {
  if (!appInstance || typeof appInstance.sendMessage !== 'function') {
    console.log('[MOCK] sendMessage:', message);
    return false;
  }
  try {
    await appInstance.sendMessage(message);
    return true;
  } catch (err) {
    console.warn('sendMessage failed:', err.message || err);
    return false;
  }
}
