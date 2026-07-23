# Architecture

## Overview

SwipeOps is a single-page application that runs inside a sandboxed iframe. It communicates with external services through a JSON-RPC bridge. The whole app is one HTML file with all CSS and JavaScript inlined.

## Components

### Card Stack

The main UI is a vertical stack of cards. Each card shows one work item (ticket, pull request, alert). Only the top card is interactive. The cards behind it are stacked with a slight offset and dimmed.

### Drag System

The app tracks mouse and touch events. When you drag a card, the app calculates the x and y distance from the starting point. It uses these values to:

- Move the card on screen (translate)
- Rotate the card slightly (rotate)
- Change the overlay color (green for approve, red for reject, blue for escalate)

When the drag goes past a set threshold, the card flies off screen in that direction and the action is triggered.

### Action Mappings

| Gesture | Action | Target |
|---------|--------|--------|
| Swipe right | Approve / assign to sprint | Jira or similar service |
| Swipe left | Close / reject | GitHub or similar service |
| Swipe up | Escalate to team channel | Slack or similar service |

### Prioritization Engine

Before cards are shown, each item gets a priority score. The score goes up for:

- Items with high business impact
- Items that have been sitting unchanged for a long time

This means old stale tickets rise to the top instead of being lost at the bottom of a list.

### Data Flow

1. The app connects to the host platform via JSON-RPC handshake.
2. It requests a list of prioritized tickets from the service.
3. Tickets are rendered as a card stack.
4. User swipes a card.
5. The app sends a JSON-RPC call to the target service to execute the action.
6. If the action fails with a rate limit, the app enters cooldown mode and retries later.
7. When all cards are processed, a summary is sent back to the conversation.

## Security

The app runs in a sandboxed iframe with strict content security policy. It cannot:

- Make direct HTTP requests to external servers
- Load scripts from CDNs
- Access the parent page's DOM

All data flows through the JSON-RPC bridge. The host platform handles authentication and authorization using OAuth and role-based access controls.
