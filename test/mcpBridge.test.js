import {
  GESTURE_ROUTES,
  executeGestureTool,
  sendSessionSummary,
} from '../lib/mcpBridge.js';

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    passed++;
    console.log('  PASS:', message);
  } else {
    failed++;
    console.error('  FAIL:', message);
  }
}

console.log('=== SwipeOps MCP Bridge Tests ===\n');

// --- GESTURE_ROUTES ---

console.log('[GESTURE_ROUTES]');

assert(typeof GESTURE_ROUTES === 'object', 'GESTURE_ROUTES is an object');
assert(typeof GESTURE_ROUTES.right === 'object', 'has right route');
assert(typeof GESTURE_ROUTES.left === 'object', 'has left route');
assert(typeof GESTURE_ROUTES.up === 'object', 'has up route');

const directions = ['right', 'left', 'up'];
for (const dir of directions) {
  const route = GESTURE_ROUTES[dir];
  assert(typeof route.server === 'string' && route.server.length > 0, dir + ' has a server name');
  assert(typeof route.tool === 'string' && route.tool.length > 0, dir + ' has a tool name');
  assert(typeof route.actionLabel === 'string' && route.actionLabel.length > 0, dir + ' has an action label');
  assert(typeof route.formatArgs === 'function', dir + ' has formatArgs function');
}

const mockTicket = { id: 'JIRA-123', title: 'Test ticket', url: 'http://example.com', summary: ['Point 1', 'Point 2', 'Point 3'] };

const rightArgs = GESTURE_ROUTES.right.formatArgs(mockTicket);
assert(rightArgs.issueId === 'JIRA-123', 'right route uses issueId from ticket');
assert(rightArgs.fields.status === 'Selected for Development', 'right route sets correct status');

const leftArgs = GESTURE_ROUTES.left.formatArgs(mockTicket);
assert(typeof leftArgs.issueNumber === 'number' || typeof leftArgs.issueNumber === 'string', 'left route has issueNumber');
assert(leftArgs.comment.indexOf('SwipeOps') !== -1, 'left route comment mentions SwipeOps');

const upArgs = GESTURE_ROUTES.up.formatArgs(mockTicket);
assert(upArgs.channel === '#engineering-triage', 'up route uses correct channel');
assert(upArgs.text.indexOf('Test ticket') !== -1, 'up route includes ticket title');
assert(upArgs.text.indexOf('- Point 1') !== -1, 'up route includes formatted summary');

// --- executeGestureTool ---

console.log('\n[executeGestureTool]');

// Mock mode (no appInstance)
const mockResult = await executeGestureTool(null, mockTicket, 'right');
assert(mockResult.status === 'mocked', 'returns mocked status when no appInstance');
assert(mockResult.direction === 'right', 'mocked result preserves direction');
assert(mockResult.ticketId === 'JIRA-123', 'mocked result preserves ticket id');

// Unsupported direction
try {
  await executeGestureTool(null, mockTicket, 'diagonal');
  assert(false, 'should throw for unsupported direction');
} catch (e) {
  assert(e.message.indexOf('diagonal') !== -1, 'throws for unsupported direction');
}

// Real app instance that returns success
const fakeApp = {
  callServerTool: async (server, tool, args) => {
    return { success: true, server, tool, args };
  },
};

const realResult = await executeGestureTool(fakeApp, mockTicket, 'left');
assert(realResult.success === true, 'real app returns the tool result');
assert(realResult.tool === 'close_issue', 'calls correct tool for left swipe');

// Rate limit triggers onCooldown
let cooldownCalled = false;
const rateLimitApp = {
  callServerTool: async () => {
    const err = new Error('Rate Limit exceeded');
    err.code = 429;
    throw err;
  },
};

try {
  await executeGestureTool(rateLimitApp, mockTicket, 'right', {
    onCooldown: () => { cooldownCalled = true; },
  });
  assert(false, 'should throw on rate limit');
} catch (e) {
  assert(cooldownCalled === true, 'onCooldown callback is called on 429');
  assert(e.code === 429, 'rate limit error propagates');
}

// Retry on transient error, then success
let callCount = 0;
const flakyApp = {
  callServerTool: async () => {
    callCount++;
    if (callCount === 1) {
      throw new Error('econnrefused');
    }
    return { success: true };
  },
};

const retryResult = await executeGestureTool(flakyApp, mockTicket, 'right', {
  onRetry: (attempt, total) => {
    assert(attempt === 1, 'onRetry reports attempt number');
    assert(total >= 1, 'onRetry reports total attempts');
  },
});

assert(retryResult.success === true, 'succeeds after retry on transient error');
assert(callCount === 2, 'retried once after first failure');

// --- sendSessionSummary ---

console.log('\n[sendSessionSummary]');

const sent = await sendSessionSummary(null, 'test message');
assert(sent === false, 'returns false when no appInstance');

let receivedMessage = '';
const appWithSend = {
  sendMessage: async (msg) => {
    receivedMessage = msg;
  },
};

const sent2 = await sendSessionSummary(appWithSend, 'Session complete: 5 approved');
assert(sent2 === true, 'returns true when message sent');
assert(receivedMessage.indexOf('Session complete') !== -1, 'sends the correct message text');

// --- Summary ---

console.log('\nResults: ' + passed + ' passed, ' + failed + ' failed');
if (failed > 0) process.exit(1);
