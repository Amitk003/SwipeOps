# Meta-Prompt for SwipeOps

Use this prompt in the chat interface to generate the SwipeOps app.

```markdown
Generate an MCP App named 'SwipeOps'. The application must be a single, self-contained HTML file. Do not use any external CDNs for CSS or JavaScript, as the environment enforces a connect-src 'none' CSP.

The UI must feature a centralized stack of cards, visually similar to modern dating applications. Implement touch and mouse drag event listeners in vanilla JavaScript to allow the user to drag the top card. As the card is dragged, apply CSS transform: translate() and rotate() to visually move it. When the drag goes past 120 pixels horizontally or 150 pixels upward, animate the card off screen and remove it from the DOM.

Show colored overlays during drag: green tint and APPROVE badge when dragging right, red tint and REJECT badge when dragging left, blue tint and ESCALATE badge when dragging up. If the user lets go before the threshold, snap the card back to center.

Import the App class from the @modelcontextprotocol/ext-apps module via ESM. When the app loads, call app.connect() to establish the handshake, then call callServerTool to fetch tickets from the issue tracker. Display the ticket title, ID, a three-point summary, and a priority score on each card.

Add keyboard support for desktop users: ArrowRight to approve, ArrowLeft to reject, ArrowUp to escalate. Show a quick visual preview before the card flies off.

Route swipe gestures to their respective MCP tools:
- Swipe Right: Invoke update_issue tool to transition status to "Selected for Development" and assign to current user.
- Swipe Left: Invoke close_issue tool to close the dormant issue or PR with an inactivity comment.
- Swipe Up: Invoke send_message tool to post ticket details to #engineering-triage channel.

After each swipe, remove the card from the DOM, reveal the next card, and update the progress counter. On rate limit errors (HTTP 429), show a frosted-glass overlay with a spinner that lasts 5 seconds and disables dragging. On network or timeout errors, retry up to 3 times with increasing delays.

When all cards are processed, call app.sendMessage() with a summary of how many were approved, closed, and escalated.
```
