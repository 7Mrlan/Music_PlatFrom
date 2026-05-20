import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { state } from './state.js';
import * as weather from '../lib/weather.js';
import * as feishu from '../lib/feishu.js';
import type { AssembledContext, ContextFragments } from './types.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

async function readSafe(p: string): Promise<string> {
  return fs.readFile(p, 'utf-8').catch(() => '');
}

export interface AssembleOpts {
  trigger?: string;
  userInput?: string;
  toolResults?: unknown[];
}

export async function assemble(
  opts: AssembleOpts = {}
): Promise<AssembledContext> {
  const { trigger = 'manual', userInput = '', toolResults = [] } = opts;

  const [persona, taste, routines, mood, playlistsRaw] = await Promise.all([
    readSafe(path.join(root, 'prompts', 'dj-persona.md')),
    readSafe(path.join(root, 'user', 'taste.md')),
    readSafe(path.join(root, 'user', 'routines.md')),
    readSafe(path.join(root, 'user', 'mood-rules.md')),
    readSafe(path.join(root, 'user', 'playlists.json')),
  ]);

  const [w, cal] = await Promise.all([
    weather.today().catch(() => null),
    feishu.todayEvents().catch(() => null),
  ]);

  const now = new Date();
  const recentPlays = await state.recentPlays(10);
  const recentMessages = await state.recentMessages(5);

  const fragments: ContextFragments = {
    persona,
    user: { taste, routines, mood, playlists: playlistsRaw },
    env: {
      now: now.toISOString(),
      local_time: now.toTimeString().slice(0, 5),
      weekday: now.toLocaleDateString('zh-CN', { weekday: 'long' }),
      weather: w,
      calendar: cal,
    },
    memory: { recent_plays: recentPlays, recent_messages: recentMessages },
    input: { trigger, user_input: userInput, tool_results: toolResults },
    trace: { now_playing: state.raw.now, plan: state.raw.plan },
  };

  return {
    systemPrompt: renderSystemPrompt(fragments),
    userPrompt: renderUserPrompt(fragments),
    fragments,
  };
}

function renderSystemPrompt(f: ContextFragments): string {
  return [
    '# 1. 人设',
    f.persona,
    '',
    '# 2. 用户语料',
    '## taste.md',
    f.user.taste,
    '## routines.md',
    f.user.routines,
    '## mood-rules.md',
    f.user.mood,
    '## playlists.json',
    '```json',
    f.user.playlists,
    '```',
  ].join('\n');
}

function renderUserPrompt(f: ContextFragments): string {
  return [
    '# 3. 环境',
    '```json',
    JSON.stringify(f.env, null, 2),
    '```',
    '',
    '# 4. 记忆（最近）',
    '```json',
    JSON.stringify(f.memory, null, 2),
    '```',
    '',
    '# 5. 本次输入 / 工具结果',
    '```json',
    JSON.stringify(f.input, null, 2),
    '```',
    '',
    '# 6. 当前轨迹',
    '```json',
    JSON.stringify(f.trace, null, 2),
    '```',
    '',
    '现在请按人设要求，输出严格的 JSON：{ say, play, reason, segue }。',
  ].join('\n');
}
