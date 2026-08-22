const http = require('http');
const fs = require('fs');
const path = require('path');
const WebSocket = require('ws');

const PORT = 2222;
const ROOT = __dirname;

const MIME = {
  '.html': 'text/html',
  '.js':   'application/javascript',
  '.css':  'text/css',
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.svg':  'image/svg+xml',
  '.ico':  'image/x-icon',
};

const server = http.createServer((req, res) => {
  let urlPath = req.url === '/' ? '/index.html' : req.url;
  const filePath = path.join(ROOT, urlPath);
  fs.readFile(filePath, (err, data) => {
    if (err) { res.writeHead(404); res.end('Not found'); return; }
    const ext = path.extname(filePath);
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'text/plain' });
    res.end(data);
  });
});

const wss = new WebSocket.Server({ server });

let nextId = 1;
const clients = new Map(); // id -> ws

wss.on('connection', (ws) => {
  const id = nextId++;
  clients.set(id, ws);
  console.log(`Player ${id} connected  (${clients.size} online)`);

  // Tell this client their ID and how many others are already here
  ws.send(JSON.stringify({ type: 'welcome', id, count: clients.size }));

  // Tell everyone else someone joined
  broadcast({ type: 'join', id }, id);

  ws.on('message', (raw) => {
    try {
      const msg = JSON.parse(raw);
      msg.id = id;           // always stamp with server-assigned id
      broadcast(msg, id);   // relay to everyone else
    } catch (e) {}
  });

  ws.on('close', () => {
    clients.delete(id);
    console.log(`Player ${id} disconnected  (${clients.size} online)`);
    broadcast({ type: 'leave', id }, null);
  });
});

function broadcast(msg, excludeId) {
  const str = JSON.stringify(msg);
  for (const [cid, client] of clients) {
    if (client.readyState === WebSocket.OPEN && cid !== excludeId) {
      client.send(str);
    }
  }
}

server.listen(PORT, () => {
  console.log(`Tank Battle  →  http://localhost:${PORT}`);
});
