/**
 * MCP Bridge Routing for SwipeOps
 * Maps UI swipe gestures to MCP server tools and handles rate limits.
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
        assignee: 'current_user'
      }
    })
  },
  left: {
    server: 'github_mcp',
    tool: 'close_issue',
    actionLabel: 'Close Stale Issue or PR',
    formatArgs: (ticket) => ({
      issueNumber: parseInt(ticket.id.split('-').pop(), 10) || ticket.id,
      comment: 'Closed via SwipeOps due to inactivity of 30+ days.'
    })
  },
  up: {
    server: 'slack_mcp',
    tool: 'send_message',
    actionLabel: 'Escalate to Slack',
    formatArgs: (ticket) => ({
      channel: '#engineering-triage',
      text: `*Incident Escalation* via SwipeOps:\n*${ticket.title}*\nURL: ${ticket.url}\nSummary:\n- ${ticket.summary.join('\n- ')}`
    })
  }
};

/**
 * Safely invokes an MCP tool based on gesture direction.
 * Calls onCooldown() if the upstream returns a rate limit error (HTTP 429).
 * @param {Object} appInstance - Connected @modelcontextprotocol/ext-apps instance
 * @param {Object} ticket - Target card ticket payload
 * @param {'right'|'left'|'up'} direction - Swipe gesture direction
 * @param {Function} [onCooldown] - Callback fired when rate limit is hit
 * @returns {Promise<Object>} Execution result
 */
export async function executeGestureTool(appInstance, ticket, direction, onCooldown) {
  const route = GESTURE_ROUTES[direction];
  if (!route) {
    throw new Error(`Unsupported gesture direction: ${direction}`);
  }

  if (!appInstance || typeof appInstance.callServerTool !== 'function') {
    console.log(`[MOCK MCP CALL] ${direction.toUpperCase()} (${route.server}/${route.tool}) -> ${ticket.id}`);
    return { status: 'mocked', direction, ticketId: ticket.id };
  }

  try {
    const args = route.formatArgs(ticket);
    return await appInstance.callServerTool(route.server, route.tool, args);
  } catch (error) {
    if (error.code === 429 || (error.message && error.message.includes('Rate Limit'))) {
      if (typeof onCooldown === 'function') {
        onCooldown();
      }
    }
    throw error;
  }
}
