# API Reference

## Gesture to Action Mapping

| Gesture | Direction | Triggers At | What Happens |
|---------|-----------|-------------|-------------|
| Approve | Drag right | 120 px | Changes status to "Selected for Development" and assigns to you |
| Reject | Drag left | 120 px | Closes the issue with a comment about inactivity |
| Escalate | Drag up | 150 px | Posts ticket details to the #engineering-triage channel |

## Keyboard Shortcuts

On desktop, you can also use arrow keys:

| Key | Action | Same As |
|-----|--------|---------|
| Right arrow | Approve | Swipe right |
| Left arrow | Reject | Swipe left |
| Up arrow | Escalate | Swipe up |

When you press a key, the card shows a quick visual preview of the action before it flies off.

## Visual Feedback

As you drag a card, the app shows you what will happen:

- **Green tint** on the left edge when dragging right (approve). A green "APPROVE" badge appears.
- **Red tint** on the right edge when dragging left (reject). A red "REJECT" badge appears.
- **Blue tint** across the card when dragging up (escalate). A blue "ESCALATE" badge appears.

The tint and badge get stronger as you drag closer to the threshold.

If you let go before reaching the threshold, the card snaps back to center and all visual feedback disappears.

## Card Stack

Only the top card is interactive. The next two cards sit underneath with slightly smaller size and dimmer look. They slide up automatically when the top card is removed.

## Rate Limiting

If an upstream service says it is too busy (HTTP 429), the app shows a cooldown screen with a spinner and a message. During cooldown, you cannot drag any cards. The cooldown lasts 5 seconds, then you can continue.

## Retry on Transient Errors

For network errors, timeouts, or 5xx server errors, the app retries the request automatically. It retries up to 3 times with increasing delays: 1 second, then 2 seconds, then 4 seconds (plus a small random offset). If all retries fail, the error is logged and the card still moves on.

## Session Summary

When you finish all cards in the stack, the app sends a summary to the chat. The summary includes:

- Number of items approved
- Number of items closed
- Number of items escalated
- Total items processed

This lets the chat agent know what happened during the session.

## Priority Scoring

Each ticket gets a score between 0.0 and 1.0 before it appears on a card. The score uses three factors:

| Factor | Weight | What It Measures |
|--------|--------|-----------------|
| Impact | 0.4 | How serious the issue is |
| Complexity | 0.2 | How much effort is needed |
| Recency | 0.4 | How recently it was updated |

The recency term decays over time using a half-life of about 14 days. Tickets that were updated recently get a higher score. Tickets that have been sitting untouched for weeks lose this boost.

## Configuration Values

These values are at the top of the JavaScript in app/index.html:

| Setting | Default | Description |
|---------|---------|-------------|
| SWIPE_THRESHOLD_X | 120 | Pixels to drag right or left before an action triggers |
| SWIPE_THRESHOLD_Y_UP | 150 | Pixels to drag up before escalation triggers |
| ROTATION_FACTOR | 0.05 | Degrees of tilt per pixel of horizontal drag |
| COOLDOWN_MS | 5000 | How long to show the cooldown screen after a rate limit |
| RETRY_BASE_DELAY | 1000 | Starting delay in ms for retry backoff |
| RETRY_MAX_DELAY | 8000 | Maximum delay in ms for retry backoff |
| MAX_RETRIES | 3 | Number of retry attempts for transient errors |
