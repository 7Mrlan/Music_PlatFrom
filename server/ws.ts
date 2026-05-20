import { WebSocketServer, WebSocket } from 'ws';
import type { Server as HttpServer } from 'node:http';

let wss: WebSocketServer | null = null;

export function attachWs(server: HttpServer): WebSocketServer {
  wss = new WebSocketServer({ server, path: '/stream' });
  wss.on('connection', (ws: WebSocket) => {
    ws.send(JSON.stringify({ type: 'hello', payload: { ts: Date.now() } }));
  });
  return wss;
}

export function broadcast(type: string, payload: unknown): void {
  if (!wss) return;
  const msg = JSON.stringify({ type, payload, ts: Date.now() });
  for (const client of wss.clients) {
    if (client.readyState === WebSocket.OPEN) client.send(msg);
  }
}
