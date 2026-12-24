console.log('[SC-RPC] content script loaded');

let ws = null;

function connect() {
  try {
    ws = new WebSocket('ws://localhost:8787');
    ws.onopen = () => console.log('[SC-RPC] connected to bridge');
    ws.onclose = () => {
      console.log('[SC-RPC] bridge disconnected, retrying in 5s');
      setTimeout(connect, 5000);
    };
    ws.onerror = () => ws.close();
  } catch (e) {
    console.error(e);
  }
}

function send(state) {
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(state));
  }
}

function parseTime(text) {
  if (!text) return 0;
  const matches = text.match(/(\d+:\d{2}(?::\d{2})?)/g);
  if (!matches) return 0;
  const last = matches[matches.length - 1];
  const parts = last.split(':').map((n) => parseInt(n, 10) || 0);
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts[0] || 0;
}

function readPlayer() {
  const badge = document.querySelector('.playbackSoundBadge');
  const titleEl = document.querySelector('.playbackSoundBadge__titleLink');
  const artistEl = document.querySelector('.playbackSoundBadge__lightLink');
  const timePassedEl = document.querySelector('.playbackTimeline__timePassed');
  const durationEl = document.querySelector('.playbackTimeline__duration');

  if (!badge || !titleEl) return null;

  const paused = badge.classList.contains('paused');

  const avatarEl = document.querySelector('.playbackSoundBadge__avatar span');
  const bg = avatarEl ? getComputedStyle(avatarEl).backgroundImage : '';
  const artwork = (bg.match(/url\(["']?(.+?)["']?\)/)?.[1] || '')
    .replace('-t50x50.jpg', '-t500x500.jpg')
    .replace('-large.jpg', '-t500x500.jpg') || null;

  return {
    playing: !paused,
    title: titleEl.title || titleEl.textContent.trim(),
    artist: artistEl?.title || artistEl?.textContent.trim() || 'Unknown',
    artwork,
    position: parseTime(timePassedEl?.textContent),
    duration: parseTime(durationEl?.textContent),
  };
}

connect();

setInterval(() => {
  const state = readPlayer();
  if (state) send(state);
}, 4000);