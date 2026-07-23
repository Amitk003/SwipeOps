# Setup Guide

Follow this guide to get SwipeOps running.

## What You Need

- Docker installed on your machine
- API keys for the services you want to connect (Jira, GitHub, Slack, or others)
- Access to an MCP-compatible platform that supports the Apps extension

## Step 1: Deploy the Platform

Run the platform using Docker:

```
docker pull archestra/platform:latest
docker run -d -v /var/run/docker.sock:/var/run/docker.sock -p 3000:3000 --name control-plane archestra/platform:latest
```

This starts the platform on port 3000. The docker socket mount lets the platform manage MCP server containers automatically.

## Step 2: Configure API Keys

1. Open the admin dashboard at http://localhost:3000.
2. Add your API keys for the LLM provider.
3. Go to the MCP registry section and install the service connectors you need:
   - To work with issues and tickets: install the issue tracker connector
   - To work with pull requests: install the code repository connector
   - To work with team communication: install the messaging connector

## Step 3: Authenticate Services

In the dashboard, go through the OAuth flow for each service:

1. Click "Connect" on the service you want to use.
2. Follow the browser popup to authorize access.
3. Verify the connection by running a test query in the chat (for example: "show my open tickets").

The platform handles user identity and token exchange automatically. All actions will run under your account.

## Step 4: Generate the App

In the chat interface, describe what you want to build. The platform will generate the SwipeOps app as an interactive UI inside the conversation. Use the meta-prompt from the prompt/ folder to get consistent results.

## Step 5: Start Triaging

Once the app loads, you will see a stack of cards. Drag cards left, right, or up to process them. Actions are executed instantly against the connected services.

## Folder Structure

After setup, your project folder should look like this:

```
SwipeOps/
  app/
    index.html       - The swipe application
  docs/
    architecture.md  - System architecture docs
    setup.md         - This guide
    api.md           - API reference and gesture mappings
    development.md   - Guide for modifications
  lib/
    priority.js      - Priority scoring module
  prompt/
    meta-prompt.md   - The generation prompt
```
