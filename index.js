import { Client } from 'discord-rpc';
import { WebSocketServer } from 'ws';

const CLIENT_ID = 'PASTE_YOUR_APP_ID_HERE';
const PORT = 8787;

const rpc = new Client({ transport: 'ipc' });
let rpcReady = false;

rpc.on('ready', () => {
  rpcReady = true;
  console.log('Discord RPC ready');
});

await rpc.login({ clientId: CLIENT_ID });

const wss = new WebSocketServer({ port: PORT });
console.log('WebSocket server listening on ws://localhost:' + PORT);

let lastUpdateAt = 0;

wss.on('connection', (ws) => {
  console.log('Extension connected');

  ws.on('message', async (data) => {
    let state;
    try {
      state = JSON.parse(data.toString());
    } catch {
      return;
    }

    if (!rpcReady) return;

    const now = Date.now();
    if (now - lastUpdateAt < 4000) return;
    lastUpdateAt = now;

    if (!state.playing) {
      await rpc.clearActivity().catch(() => {});
      console.log('cleared');
      return;
    }

    try {
      await rpc.setActivity({
        details: state.title.slice(0, 128),
        state: ('by ' + state.artist).slice(0, 128),
        largeImageKey: state.artwork || undefined,
        largeImageText: state.title.slice(0, 128),
        startTimestamp: Math.floor(Date.now() / 1000) - state.position,
        endTimestamp: Math.floor(Date.now() / 1000) + (state.duration - state.position),
        instance: false,
      });
      console.log('set:', state.title, '-', state.artist);
    } catch (err) {
      console.error('setActivity failed:', err.message);
    }
  });

  ws.on('close', () => console.log('Extension disconnected'));
});