# Architecture

## Overview

SwipeOps is a single-page application that runs inside a sandboxed iframe. It talks to external services through a JSON-RPC bridge. The whole app is one HTML file with all CSS and JavaScript inlined. There is no build step, no server, and no database.

## How Data Flows

1. The app connects to the platform using JSON-RPC handshake.
2. It asks for a list of tickets from the connected services.
3. Tickets are displayed as a stack of cards.
4. You swipe a card to make a decision.
5. The app sends the decision to the right service through the bridge.
6. If the service is busy, the app waits and retries.
7. When all cards are done, a summary goes back to the chat.

```
you swipe -> card animation -> JSON-RPC call -> service API -> state change
```

## Components

### Card Stack

Cards stack on top of each other. The top card is the active one. The next two cards sit underneath with a slight offset and darker look. When you swipe the top card off, the next one slides up.

### Drag System

The app tracks mouse and touch events. When you drag a card, it calculates how far you moved on the screen. It uses that to:

- Move the card with your finger or mouse (translate)
- Tilt the card slightly (rotate)
- Show colored overlays (green for approval, red for rejection, blue for escalation)

If you drag past a set limit (120 pixels sideways, 150 pixels upward), the card flies off and the action happens. If you let go before the limit, the card snaps back.

### Keyboard Support

On desktop, you can also use arrow keys:
- Right arrow to approve
- Left arrow to reject
- Up arrow to escalate

The keyboard gives a quick visual preview before the card flies off.

### Prioritization Engine

Before cards are shown, each ticket gets a priority score between 0.0 and 1.0. The score is based on three things:

- Business impact (how serious is this)
- Complexity (how much work is needed)
- Recency (how long since it was last touched)

The formula is: score = (impact weight * impact) + (complexity weight * complexity) + (recency weight * e^(-decay * days inactive))

Newer tickets score higher because the recency term is bigger. Among tickets with the same impact and complexity, the one that hasnt been touched in a while loses its recency boost first.

### MCP Bridge

The bridge maps each swipe direction to a specific service and tool:

| Gesture | Server | Tool | What It Does |
|---------|--------|------|-------------|
| Swipe right | Issue tracker | update_issue | Changes status to "Selected for Development" and assigns to you |
| Swipe left | Code repository | close_issue | Closes the issue or PR with a note about inactivity |
| Swipe up | Team messaging | send_message | Posts ticket details to the triage channel |

If a tool call fails because of a network issue or timeout, the bridge retries up to 3 times with increasing delays (1 second, 2 seconds, 4 seconds). If the error is a rate limit (HTTP 429), it shows a cooldown screen instead.

## Project Structure

```
SwipeOps/
  app/
    index.html          - The swipe application (self-contained)
  lib/
    mcpBridge.js        - MCP connection and tool routing
    priorityEngine.js   - Priority scoring and ranking
  docs/                 - Documentation
  prompt/
    meta-prompt.md      - The prompt used to generate the app
  test/
    mcpBridge.test.js   - Tests for the MCP bridge
    priorityEngine.test.js - Tests for the priority engine
  README.md             - Project overview
```

## Security

The app runs in a sandboxed iframe with a strict security policy. It cannot:

- Make direct network requests to outside servers
- Load scripts from CDNs or external sources
- Access the parent page

All data flows through the JSON-RPC bridge. The platform handles authentication using OAuth and enforces role-based access controls on every action.
