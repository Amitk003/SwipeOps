# SwipeOps

SwipeOps turns your team's backlog grooming and incident triage into something fast and simple. Instead of clicking through menus and dashboards, you swipe through tasks like cards.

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
- **Swipe gestures.** Right = approve, Left = close, Up = escalate. Three gestures cover your triage needs.
- **AI-summarized cards.** Each card shows a short title, a three-point summary (context, risk, action), and a priority score.
- **Priority scoring.** Stale items float to the top so you never forget old tickets.
- **Rate limit protection.** If an API hits a rate limit, SwipeOps pauses and waits before sending more requests.
- **Session summary.** When you finish a stack, a summary of what you did goes back into the conversation.

## Architecture

SwipeOps runs as a single self-contained HTML file inside a sandboxed iframe. It talks to external services through a secure gateway using JSON-RPC messages. All CSS and JavaScript is inlined because the environment does not allow loading external scripts.

```
[user swipes] --> [card animation] --> [JSON-RPC call] --> [service API] --> [state change]
```

## Quick Start

1. Deploy the platform environment using the provided Docker setup.
2. Configure your API keys for the services you use.
3. Use the meta-prompt in the chat interface to generate the SwipeOps app.
4. Start swiping through your backlog.

For detailed instructions, see [docs/setup.md](docs/setup.md).

## Technology

- **UI:** Vanilla HTML, CSS, JavaScript (no frameworks or CDNs)
- **Communication:** JSON-RPC over postMessage
- **Protocol:** Model Context Protocol (MCP) with Apps extension
- **Security:** Sandboxed iframe with CSP enforcement
- **APIs:** Jira, GitHub, Slack (pluggable to any MCP-compatible service)

## Project Structure

```
SwipeOps/
  app/          - The swipe application (single HTML file)
  docs/         - Setup, architecture, and development guides
  lib/          - Supporting modules (priority engine, etc.)
  prompt/       - The meta-prompt used to generate the app
```

## License

MIT
