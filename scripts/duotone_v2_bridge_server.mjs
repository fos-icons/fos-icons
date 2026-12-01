// Minimal Desktop-Bridge-compatible server: the Figma plugin auto-connects (ports 9223-9232).
// POST /run with JS body -> executed in Figma via EXECUTE_CODE; response = plugin result JSON.
import http from 'http';
import { WebSocketServer } from 'ws';
const PORT = +(process.env.PORT || 9231);
let sock = null, seq = 0; const pending = new Map();
const handler = async (req, res) => {
  if (req.url === '/health') {
    res.writeHead(200, { 'content-type': 'application/json', 'access-control-allow-origin': '*' });
    return res.end(JSON.stringify({ status: 'ok', version: '1.41.5', clients: sock ? 1 : 0 }));
  }
  if (req.url.startsWith('/run') && req.method === 'POST') {
    let body = ''; for await (const c of req) body += c;
    if (!sock) { res.writeHead(503); return res.end('{"error":"plugin not connected"}'); }
    const timeout = +(new URL(req.url, 'http://x').searchParams.get('timeout') || 120000);
    const id = 'job' + (++seq);
    const p = new Promise((ok) => pending.set(id, ok));
    sock.send(JSON.stringify({ id, method: 'EXECUTE_CODE', params: { code: body, timeout } }));
    const out = await Promise.race([p, new Promise(r => setTimeout(() => r({ error: 'timeout' }), timeout + 10000))]);
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify(out));
  }
  res.writeHead(404); res.end();
};
const servers = [http.createServer(handler), http.createServer(handler)];
const wss = new WebSocketServer({ noServer: true });
for (const srv of servers) srv.on('upgrade', (req, s, h) => wss.handleUpgrade(req, s, h, (ws) => wss.emit('connection', ws, req)));
wss.on('connection', (ws) => {
  sock = ws; console.log('plugin connected');
  ws.send(JSON.stringify({ type: 'SERVER_HELLO', data: { port: PORT, pid: process.pid, serverVersion: '1.41.5' } }));
  ws.on('message', (m) => { try { const j = JSON.parse(m); if (j.id && pending.has(j.id)) { pending.get(j.id)(j); pending.delete(j.id); } } catch {} });
  ws.on('close', () => { if (sock === ws) sock = null; console.log('plugin disconnected'); });
});
servers[0].listen(PORT, '127.0.0.1', () => console.log('listening v4', PORT));
servers[1].listen(PORT, '::1', () => console.log('listening v6', PORT));
