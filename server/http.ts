import { Router, type Request, type Response, type NextFunction } from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { state } from './state.js';
import { classifyIntent } from './router.js';
import { broadcast } from './ws.js';
import { assemble } from './context.js';
import * as claude from './claude.js';
import * as netease from '../lib/netease.js';
import * as tts from './tts.js';
import { fireNow } from './scheduler.js';
import type { Reply, Track } from './types.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const userDir = path.resolve(__dirname, '..', 'user');

export function buildHttpRouter(): Router {
  const r = Router();

  r.get('/api/now', (_req: Request, res: Response) => {
    res.json(state.raw.now);
  });

  r.get('/api/health', (_req: Request, res: Response) => {
    const has = (v: string | undefined) => Boolean(v && v.trim());
    res.json({
      ok: true,
      uptime_s: Math.round(process.uptime()),
      env: {
        claude: has(process.env.ANTHROPIC_API_KEY),
        claude_baseurl: has(process.env.ANTHROPIC_BASE_URL),
        fish: has(process.env.FISH_API_KEY),
        fish_voice: has(process.env.FISH_VOICE_ID),
        weather: has(process.env.OPENWEATHER_KEY),
        feishu: has(process.env.FEISHU_APP_ID) && has(process.env.FEISHU_APP_SECRET),
        netease: has(process.env.NETEASE_API_BASE),
      },
      mock_brain: process.env.CLAUDIO_MOCK_BRAIN === '1',
    });
  });

  r.get('/api/taste', async (_req: Request, res: Response) => {
    const [taste, routines, mood, playlists] = await Promise.all([
      fs.readFile(path.join(userDir, 'taste.md'), 'utf-8').catch(() => ''),
      fs.readFile(path.join(userDir, 'routines.md'), 'utf-8').catch(() => ''),
      fs.readFile(path.join(userDir, 'mood-rules.md'), 'utf-8').catch(() => ''),
      fs.readFile(path.join(userDir, 'playlists.json'), 'utf-8').catch(() => '{}'),
    ]);
    res.json({
      taste,
      routines,
      mood_rules: mood,
      playlists: JSON.parse(playlists || '{}'),
    });
  });

  r.get('/api/plan/today', (_req: Request, res: Response) => {
    res.json(state.raw.plan);
  });

  r.get('/api/next', (_req: Request, res: Response) => {
    const plan = state.raw.plan;
    const now = state.raw.now.track;
    const items = plan.items || [];
    if (items.length === 0) {
      res.json({ next: null, source: 'empty' });
      return;
    }
    let idx = 0;
    if (now) {
      const i = items.findIndex(
        (t) => t.id === now.id || (t.title === now.title && t.artist === now.artist)
      );
      idx = i >= 0 ? i + 1 : 0;
    }
    const next = items[idx] ?? null;
    res.json({ next, source: next ? 'plan' : 'end-of-plan', position: idx });
  });

  r.post('/api/chat', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const text: string = req.body?.text || '';
      const intent = classifyIntent(text);
      await state.append('messages', { role: 'user', text, intent });

      let reply: Reply;
      let toolResults: unknown[] = [];

      if (intent.kind === 'command') {
        reply = {
          say: `好的，${intent.action}。`,
          play: [],
          reason: `command:${intent.action}`,
          segue: '',
        };
        broadcast('command', { action: intent.action });
      } else if (intent.kind === 'music') {
        const songs: Track[] = await netease.search(intent.query, 5);
        toolResults = [{ tool: 'netease.search', query: intent.query, songs }];
        const ctx = await assemble({
          trigger: 'chat:music',
          userInput: text,
          toolResults,
        });
        reply = await claude.ask(ctx);
      } else if (intent.kind === 'chat') {
        const ctx = await assemble({ trigger: 'chat', userInput: text });
        reply = await claude.ask(ctx);
      } else {
        reply = { say: '', play: [], reason: 'noop', segue: '' };
      }

      await state.append('messages', { role: 'assistant', ...reply });

      let audio = null;
      if (reply.say) {
        try {
          audio = await tts.ensure(reply.say);
        } catch (e) {
          console.warn('[tts] ensure failed:', (e as Error).message);
        }
      }

      if (reply.say) broadcast('say', { say: reply.say, audio });
      if (Array.isArray(reply.play) && reply.play.length) {
        broadcast('queue', { play: reply.play });
      }
      res.json({ ...reply, audio });
    } catch (e) {
      next(e);
    }
  });

  r.post('/api/scheduler/fire', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const trigger: string = req.body?.trigger || 'manual';
      const reply = await fireNow(trigger);
      res.json(reply);
    } catch (e) {
      next(e);
    }
  });

  r.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('[http] error:', err);
    res.status(500).json({ error: err.message });
  });

  return r;
}
