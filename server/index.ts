import 'dotenv/config';
import express from 'express';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildHttpRouter } from './http.js';
import { attachWs } from './ws.js';
import { start as startScheduler } from './scheduler.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 8080);

const app = express();
app.use(express.json({ limit: '1mb' }));

app.use(buildHttpRouter());

app.use('/tts', express.static(path.resolve(__dirname, '..', 'cache', 'tts')));
app.use('/', express.static(path.resolve(__dirname, '..', 'public')));

const server = http.createServer(app);
attachWs(server);

server.listen(PORT, () => {
  console.log(`[claudio] http://localhost:${PORT}`);
  console.log(`[claudio] ws   ://localhost:${PORT}/stream`);
  startScheduler();
});
