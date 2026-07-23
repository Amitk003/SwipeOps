# SwipeOps

SwipeOps turns your teams backlog grooming and incident triage into something fast and simple. Instead of clicking through menus and dashboards, you swipe through tasks like cards.

## Why SwipeOps?

Backlog rot is real. Stale tickets pile up, pull requests sit unreviewed, and alerts get ignored. Traditional tools show you long lists and complex boards that take too many clicks to process one item. SwipeOps changes that by showing you one thing at a time and letting you decide in a single motion.

## How It Works

1. Open SwipeOps in your chat interface.
2. You see a stack of cards. Each card is one ticket, pull request, or alert.
3. Swipe right to approve or assign it to the current sprint.
4. Swipe left to close or reject it.
5. Swipe up to escalate to a team channel for discussion.

The app processes your decisions instantly. No page refreshes. No form filling.

## Key Features

- **One-at-a-time focus.** See all the context you need on a single card. No clutter.
- **Swipe gestures.** Right = approve, Left = close, Up = escalate. Keyboard arrow keys also work on desktop.
- **AI-summarized cards.** Each card shows a short title, a three-point summary (context, risk, action), and a priority score.
- **Priority scoring.** Every ticket gets a score based on impact, complexity, and how long its been untouched.
- **Retry on failure.** If a service is temporarily down, SwipeOps retries with backoff before giving up.
- **Rate limit protection.** If an API hits a rate limit, SwipeOps pauses and waits before sending more requests.
- **Session summary.** When you finish a stack, a summary of what you did goes back into the conversation.

## Quick Start

1. Deploy the platform environment using Docker (see [docs/setup.md](docs/setup.md)).
2. Configure your API keys for the services you use.
3. Use the meta-prompt in the chat interface to generate the SwipeOps app.
4. Start swiping through your backlog.

## Project Structure

```
SwipeOps/
  app/
    index.html           - The swipe application (self-contained single file)
  lib/
    mcpBridge.js         - MCP connection, gesture routing, retry logic
    priorityEngine.js    - Priority scoring formula and ranking
  docs/
    architecture.md      - How the system is built
    setup.md             - Step-by-step setup guide
    api.md               - Gesture mappings and configuration reference
    development.md       - How to modify and extend the app
  prompt/
    meta-prompt.md       - The prompt for generating the app
  test/
    mcpBridge.test.js    - Tests for the MCP bridge
    priorityEngine.test.js - Tests for the priority engine
  package.json           - Node.js package config (for running tests)
```

## Technology

- **UI:** Vanilla HTML, CSS, JavaScript (no frameworks or CDNs)
- **Communication:** JSON-RPC over postMessage
- **Protocol:** Model Context Protocol (MCP) with Apps extension
- **Security:** Sandboxed iframe with CSP enforcement
- **APIs:** Jira, GitHub, Slack (pluggable to any MCP-compatible service)

## License

MIT
