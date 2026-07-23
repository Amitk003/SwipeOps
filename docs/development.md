# Development Guide

## Project Structure

```
app/
  index.html         - The main application. One file with all HTML, CSS, and JS.
lib/
  mcpBridge.js       - MCP connection, tool routing, retry logic
  priorityEngine.js  - Priority scoring and ranking formula
prompt/
  meta-prompt.md     - The prompt for generating the app in the chat
test/
  mcpBridge.test.js  - Tests for the MCP bridge module
  priorityEngine.test.js - Tests for the priority engine module
```

## The App File (app/index.html)

index.html is the entire application. It contains:

- All HTML structure in the body
- All CSS styles in a single style tag in the head
- All JavaScript in a single module script tag at the bottom

There are no external dependencies, no build step, and no package manager needed to run it.

### Card Styling

Look for CSS classes starting with .card-:

- .card - the card container (size, background, shadow, border-radius)
- .card-title - the ticket headline text
- .card-summary .point - the three bullet points on each card
- .card-footer - the bottom section with priority and assignee
- .card-overlay.approve / .reject / .escalate - colored overlays during drag
- .card-badge.approve / .reject / .escalate - the big action labels during drag
- .card:nth-child(2) and .card:nth-child(3) - the stacked cards underneath

### JavaScript Functions

| Function | What It Does |
|----------|-------------|
| startDrag | Records the starting mouse or touch position on the active card |
| moveDrag | Calculates distance moved and updates card position, rotation, and overlays |
| endDrag | Checks if the drag crossed a threshold and triggers the action or snaps back |
| updateCardVisuals | Applies CSS transforms and overlay opacity based on drag distance |
| swipeCard | Decides which direction and triggers the animation + tool call |
| animateAndAdvance | Plays the fly-off animation and moves to the next card |
| safeExecuteTool | Calls the right MCP tool with retry logic |
| showCooldown | Shows the cooldown overlay for 5 seconds |
| endSession | Sends a summary message back to the chat |
| initMCP | Connects to the platform, fetches tickets, or falls back to mock data |

### Configuration Constants

At the top of the script section:

```javascript
SWIPE_THRESHOLD_X = 120      // horizontal swipe distance in pixels
SWIPE_THRESHOLD_Y_UP = 150   // upward swipe distance in pixels
ROTATION_FACTOR = 0.05       // degrees of tilt per pixel
COOLDOWN_MS = 5000           // cooldown duration in milliseconds
RETRY_BASE_DELAY = 1000      // starting delay for retry backoff
RETRY_MAX_DELAY = 8000       // max delay for retry backoff
MAX_RETRIES = 3              // number of retry attempts
```

## Understanding the Library Modules

### lib/priorityEngine.js

This module calculates priority scores for tickets. Key functions:

- calculatePriority(ticket, weights) - Returns a score from 0.0 to 1.0
- calculateBatch(tickets, weights) - Scores multiple tickets at once
- getPriorityLabel(score) - Returns "critical", "high", "medium", or "low"
- rankTickets(tickets, weights) - Sorts tickets by score from highest to lowest
- normalizeTicket(ticket) - Fills in missing fields with safe defaults

### lib/mcpBridge.js

This module handles communication with the platform. Key functions:

- createApp(onStateChange) - Connects to the platform with retry, returns an App instance
- executeGestureTool(app, ticket, direction, options) - Calls the right MCP tool with retry
- sendSessionSummary(app, message) - Sends a message back to the chat
- GESTURE_ROUTES - The mapping of swipe directions to server/tool/args

The ConnectionState object tracks connection status:
- DISCONNECTED - Not connected yet
- CONNECTING - Attempting to connect
- CONNECTED - Connected and ready
- FAILED - Could not connect after retries

## Modifying Gesture Routes

To change what happens when you swipe in a certain direction:

1. Open `lib/mcpBridge.js` and find the GESTURE_ROUTES object.
2. Add, remove, or change entries. Each entry needs: server, tool, actionLabel, and formatArgs.
3. Update the same mapping in `app/index.html` (the inline GESTURE_ROUTES object).
4. Update the meta-prompt in `prompt/meta-prompt.md` to match.

## Adding a New Gesture

1. Add a new direction check in `endDrag` for the new gesture.
2. Create the CSS classes for the overlay and badge colors.
3. Add the route in the GESTURE_ROUTES objects (both in index.html and mcpBridge.js).
4. Add the instruction hint in the HTML footer.
5. Update the meta-prompt.

## Testing

The project has two test files that run with Node.js:

```bash
node test/priorityEngine.test.js
node test/mcpBridge.test.js
```

Both output pass/fail results for each test case. The priority engine tests cover scoring math, edge cases, and ranking. The MCP bridge tests cover route definitions, mock mode, real calls, rate limits, and retry behavior.

To test the UI, open app/index.html in a browser. It loads with mock data so you can check the card layout, drag physics, animations, and empty state without needing the platform.
