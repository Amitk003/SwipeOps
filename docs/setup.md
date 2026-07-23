# Setup Guide

This guide walks you through getting SwipeOps running.

## What You Need

- Docker installed on your machine
- API keys for the services you want to connect (Jira, GitHub, Slack)
- Access to an MCP-compatible platform

## Step 1: Deploy the Platform

Pull and start the platform using Docker:

```bash
docker pull archestra/platform:latest
docker run -d -v /var/run/docker.sock:/var/run/docker.sock -p 3000:3000 --name control-plane archestra/platform:latest
```

This starts the platform on port 3000. The Docker socket mount lets the platform manage MCP server containers on its own.

## Step 2: Configure API Keys

1. Open the admin dashboard at http://localhost:3000.
2. Add your API keys for the LLM provider.
3. Go to the MCP registry section and install the connectors you need:

   - For issue tracking: install the issue tracker connector (like Jira)
   - For pull requests: install the code repository connector (like GitHub)
   - For team alerts: install the messaging connector (like Slack)

## Step 3: Authenticate Services

In the dashboard, connect each service:

1. Click "Connect" next to the service.
2. Authorize access through the browser popup.
3. Test the connection by typing a simple request in the chat, for example: "show my open tickets"

The platform handles user identity and token exchange. Every action will run under your account.

## Step 4: Generate the App

In the chat interface, send the meta-prompt from the prompt/ folder. The platform reads the prompt and generates the SwipeOps app as an interactive UI inside the conversation.

After the app appears, you should see a stack of cards with mock or real tickets depending on the connection.

## Step 5: Start Triaging

- Drag a card right to approve and assign it.
- Drag a card left to close it.
- Drag a card up to escalate it to the triage channel.
- On desktop, you can also use the arrow keys.

When you finish the stack, a summary of what you did goes back into the chat.

## Testing Without the Platform

You can open `app/index.html` directly in a browser. It loads with mock data so you can test the UI and animations without setting up the platform. All actions will log to the console instead of calling real services.

## Running Tests

The project has automated tests for the priority engine and the MCP bridge. Run them with:

```bash
node test/priorityEngine.test.js
node test/mcpBridge.test.js
```

These tests check the math behind priority scoring, the gesture routing, retry logic, and error handling.
