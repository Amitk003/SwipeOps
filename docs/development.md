# Development Guide

## Project Structure

The app is a single HTML file at `app/index.html`. This file contains all the HTML, CSS, and JavaScript needed to run. There is no build step, no package manager, and no dependencies to install.

## Making Changes

### Editing the Card Design

Card styling is in the `<style>` section at the top of the HTML file. Look for classes starting with `.card-`:

- `.card` - the main card container
- `.card-title` - the ticket title
- `.card-summary` - the three bullet points
- `.card-footer` - priority and assignee at the bottom
- `.card-overlay.*` - the colored overlay that appears during drag
- `.card-badge.*` - the APPROVE/REJECT/ESCALATE badges

### Changing Drag Behavior

The drag logic is in the JavaScript section. Key functions:

- `startDrag` - records the starting mouse/touch position
- `moveDrag` - calculates offset and updates card visuals
- `endDrag` - decides whether to swipe or snap back
- `swipeCard` - animates the card off screen and triggers the action

The thresholds are at the top of the script:

```
SWIPE_THRESHOLD_X = 120   - horizontal swipe distance in pixels
SWIPE_THRESHOLD_Y_UP = 150 - vertical swipe distance in pixels
ROTATION_FACTOR = 0.05     - how much the card tilts per pixel
COOLDOWN_MS = 5000         - cooldown duration in milliseconds
```

### Adding a New Gesture

1. Add a new condition in `endDrag` for the new direction.
2. Create a new `card-overlay` and `card-badge` CSS class with the right color.
3. Wire up the action in `safeExecuteTool`.

### Changing Data Source

The app uses mock data by default for development. To connect to a real data source, update the `initMCP` function. It tries to connect to the MCP platform and fetch tickets from there. If that fails, it falls back to the hardcoded mock data array.

## Testing

Open `app/index.html` directly in a browser to test the UI. The mock data loads automatically. Drag cards to see the animations and console logs for the actions.

For testing with real data, deploy the platform and use the meta-prompt to generate the app.

## Meta-Prompt

The meta-prompt in `prompt/meta-prompt.md` is used to generate the app inside the chat interface. If you make changes to the HTML, update the meta-prompt to match. The prompt should describe exactly what the generated app should do.
