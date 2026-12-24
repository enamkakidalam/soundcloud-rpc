# SoundCloud RPC

Shows what you're playing on SoundCloud as a Discord Rich Presence activity.

## How it works

- `extension/` — Chrome extension that reads SoundCloud's player state from the DOM
- `bridge/` — Node.js app that receives state over WebSocket and pushes it to Discord RPC

## Setup

### 1. Register a Discord Application

1. Go to https://discord.com/developers/applications
2. Create a new application
3. Copy the Application ID

### 2. Run the bridge

```bash
cd bridge
npm install