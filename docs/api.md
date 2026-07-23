# API Reference

## Gesture Matrix

| Gesture | Direction | Triggers When | Action Taken |
|---------|-----------|---------------|--------------|
| Approve | Right | Drag more than 120px to the right | Transitions the item to "Selected for Development" and assigns to you |
| Reject | Left | Drag more than 120px to the left | Closes the item with a comment about inactivity |
| Escalate | Up | Drag more than 150px upward | Sends the item details to the team triage channel |

## Visual Feedback

As you drag a card, the app gives you real-time feedback:

- **Dragging right:** The card tilts right and a green tint appears.
- **Dragging left:** The card tilts left and a red tint appears.
- **Dragging up:** A blue tint appears and the card stays centered.
- **Threshold markers:** Badges saying "APPROVE", "REJECT", or "ESCALATE" fade in as you cross the threshold.

If you let go before crossing a threshold, the card snaps back to center.

## Cards Under the Top Card

The top card is fully interactive. The next two cards are stacked underneath with a small offset and reduced brightness. They slide into place when the top card is removed.

## Rate Limiting

When an upstream API returns a rate limit error (HTTP 429), SwipeOps shows a cooldown overlay. The overlay has a spinner and a message. During cooldown, dragging is disabled. After 5 seconds the overlay disappears and you can continue.

## Session Summary

When you process all cards in the stack, the app sends a summary message back to the conversation. The summary includes:

- How many items you approved
- How many items you closed
- How many items you escalated
- Total items processed

This helps the conversation agent understand what happened during the triage session.

## Configuration

The following values are set in the app and can be changed:

| Setting | Default | Description |
|---------|---------|-------------|
| Swipe threshold X | 120px | Minimum horizontal drag to trigger an action |
| Swipe threshold Y | 150px | Minimum upward drag to trigger escalation |
| Rotation factor | 0.05 | Degrees of rotation per pixel of drag |
| Cooldown period | 5000ms | How long to wait after a rate limit error |
