# SwipeOps Meta-Prompt

Use this exact meta-prompt in the Archestra AI chat interface to generate the SwipeOps app.

```markdown
Generate an MCP App named 'SwipeOps'. The application must be a single, self-contained HTML file. Do not use any external CDNs for CSS or JavaScript, as the environment enforces a connect-src 'none' CSP.

The UI must feature a centralized stack of cards, visually similar to modern dating applications. Implement touch and mouse drag event listeners in vanilla JavaScript to allow the user to drag the top card. As the card is dragged, apply CSS transform: translate() and rotate() to visually move it.

Import the App class from the @modelcontextprotocol/ext-apps module via ESM. Upon app.connect(), use callServerTool to invoke the Jira MCP server and fetch open tickets. Display the ticket title and a synthesized summary on the card.

Route swipe gestures to their respective MCP tools:
- Swipe Right: Invoke Atlassian Rovo MCP 'update_issue' tool to transition status to "Selected for Development" and assign ticket to current user.
- Swipe Left: Invoke GitHub MCP 'close_issue' tool to close dormant PR or issue with inactivity comment.
- Swipe Up: Invoke Slack MCP 'send_message' tool to post ticket details to #engineering-triage.

Remove the card from the DOM after a swipe, reveal the next card, and update progress stats. Wrap tool executions in error handlers to display a frosted-glass rate-limit cooldown overlay if HTTP 429 occurs.
```
