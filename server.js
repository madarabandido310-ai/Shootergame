const http = require('http');
const fs = require('fs');
const path = require('path');
const WebSocket = require('ws');

const PORT = Number(process.env.SERVER_PORT || process.env.PORT || 3000);
const rooms = new Map();

// Detect the frontend directory, including the possible translated folder name.
const candidates = ['public', 'Public', 'Público', 'publico'];
const ROOT = candidates.map(name => path.join(__dirname, name))
  .find(dir => fs.existsSync(dir) && fs.statSync(dir).isDirectory())
  || path.join(__dirname, 'public');

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8'
};

const send = (ws, obj) => {
  if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(obj));
};
const broadcast = (room, obj, except = null) => {
  for (const client of room.clients) if (client !== except) send(client, obj);
};

function clean(state) {
  if (!state || typeof state !== 'object') return null;
  const n = (value, min = -100, max = 100) =>
    Number.isFinite(+value) ? Math.max(min, Math.min(max, +value)) : 0;
  return {
    x: n(state.x), z: n(state.z), yaw: n(state.yaw),
    pitch: n(state.pitch, -1.3, 1.3), hp: n(state.hp, 0, 100),
    alive: !!state.alive, score: n(state.score, 0, 999)
  };
}

function leave(ws) {
  if (!ws.roomCode) return;
  const room = rooms.get(ws.roomCode);
  if (room) {
    room.clients.delete(ws);
    room.players.delete(ws.playerId);
    broadcast(room, { type: 'peer-left', playerId: ws.playerId });
    if (!room.clients.size) rooms.delete(room.code);
  }
  ws.roomCode = null;
  ws.playerId = null;
}

function join(ws, room, id) {
  ws.roomCode = room.code;
  ws.playerId = id;
  room.clients.add(ws);
  room.players.set(id, null);
  send(ws, { type: 'room', code: room.code, playerId: id });
}

function findIndexFile() {
  for (const name of ['index.html', 'Index.html', 'INDEX.html']) {
    const full = path.join(ROOT, name);
    if (fs.existsSync(full) && fs.statSync(full).isFile()) return name;
  }
  return null;
}

const server = http.createServer((req, res) => {
  let urlPath;
  try {
    urlPath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch {
    res.writeHead(400);
    return res.end('Bad request');
  }

  if (urlPath === '/') {
    const indexName = findIndexFile();
    if (!indexName) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end(`index.html not found in frontend directory: ${ROOT}`);
    }
    urlPath = '/' + indexName;
  }

  const filePath = path.resolve(ROOT, '.' + urlPath);
  if (!filePath.startsWith(ROOT + path.sep) && filePath !== ROOT) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  fs.readFile(filePath, (error, contents) => {
    if (error) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end(`Not found: ${urlPath}`);
    }
    res.writeHead(200, {
      'Content-Type': mime[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-cache'
    });
    res.end(contents);
  });
});

const wss = new WebSocket.Server({ server, maxPayload: 16 * 1024, perMessageDeflate: false });
wss.on('connection', ws => {
  ws.roomCode = null;
  ws.playerId = null;
  ws.lastState = 0;
  ws.lastShot = 0;
  send(ws, { type: 'connected' });

  ws.on('message', raw => {
    let message;
    try { message = JSON.parse(raw.toString()); } catch { return; }

    if (message.type === 'create') {
      if (ws.roomCode) leave(ws);
      let code = Math.random().toString(36).slice(2, 6).toUpperCase();
      while (rooms.has(code)) code = Math.random().toString(36).slice(2, 6).toUpperCase();
      const room = { code, clients: new Set(), players: new Map() };
      rooms.set(code, room);
      join(ws, room, 0);
      send(ws, { type: 'created', code, playerId: 0 });
    } else if (message.type === 'join') {
      const code = String(message.code || '').trim().toUpperCase();
      const room = rooms.get(code);
      if (!room) { send(ws, { type: 'error', message: 'Sala não encontrada.' }); return; }
      if (room.clients.size >= 2) { send(ws, { type: 'error', message: 'Sala cheia.' }); return; }
      if (ws.roomCode) leave(ws);
      const id = room.players.has(0) ? 1 : 0;
      join(ws, room, id);
      send(ws, { type: 'joined', code, playerId: id });
      broadcast(room, { type: 'peer-joined', playerId: id }, ws);
      for (const [otherId, state] of room.players) if (otherId !== id && state) send(ws, { type: 'state', playerId: otherId, state });
    } else if (message.type === 'state' && ws.roomCode) {
      const room = rooms.get(ws.roomCode);
      if (!room) return;
      const now = Date.now();
      if (now - ws.lastState < 40) return;
      ws.lastState = now;
      const state = clean(message.state);
      if (state) {
        room.players.set(ws.playerId, state);
        broadcast(room, { type: 'state', playerId: ws.playerId, state }, ws);
      }
    } else if (message.type === 'shot' && ws.roomCode) {
      const room = rooms.get(ws.roomCode);
      if (!room) return;
      const now = Date.now();
      if (now - ws.lastShot < 180) return;
      ws.lastShot = now;
      const attacker = room.players.get(ws.playerId);
      const target = room.players.get(1 - ws.playerId);
      if (!attacker || !target || !attacker.alive || !target.alive) return;
      const dx = target.x - attacker.x;
      const dz = target.z - attacker.z;
      const distance = Math.hypot(dx, dz);
      const angle = Math.atan2(dx, dz);
      const difference = Math.atan2(Math.sin(angle - attacker.yaw), Math.cos(angle - attacker.yaw));
      if (distance < 32 && Math.abs(difference) < 0.13) {
        target.hp = Math.max(0, target.hp - 25);
        room.players.set(1 - ws.playerId, target);
        broadcast(room, { type: 'damage', playerId: 1 - ws.playerId, hp: target.hp });
        if (!target.hp) {
          target.alive = false;
          attacker.score = (attacker.score || 0) + 1;
          room.players.set(ws.playerId, attacker);
          broadcast(room, { type: 'eliminated', playerId: 1 - ws.playerId, score: attacker.score });
          const roomCode = room.code;
          const deadPlayer = 1 - ws.playerId;
          setTimeout(() => {
            const currentRoom = rooms.get(roomCode);
            const player = currentRoom && currentRoom.players.get(deadPlayer);
            if (!player) return;
            player.hp = 100; player.alive = true;
            player.x = deadPlayer === 0 ? -14 : 14; player.z = 0;
            currentRoom.players.set(deadPlayer, player);
            broadcast(currentRoom, { type: 'respawn', playerId: deadPlayer, state: player });
          }, 2500);
        }
      }
    } else if (message.type === 'ping') {
      send(ws, { type: 'pong', t: message.t });
    }
  });
  ws.on('close', () => leave(ws));
  ws.on('error', () => leave(ws));
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`BO2 server listening on ${PORT}; frontend directory: ${ROOT}`);
});
