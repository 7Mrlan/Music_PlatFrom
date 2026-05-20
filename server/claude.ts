import Anthropic from '@anthropic-ai/sdk';
import type { Reply, AssembledContext } from './types.js';

const API_KEY = process.env.ANTHROPIC_API_KEY || '';
const BASE_URL = process.env.ANTHROPIC_BASE_URL || '';
const MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-5';

let client: Anthropic | null = null;

function getClient(): Anthropic | null {
  if (!API_KEY) return null;
  if (client) return client;
  client = new Anthropic({
    apiKey: API_KEY,
    ...(BASE_URL ? { baseURL: BASE_URL } : {}),
  });
  return client;
}

export function isAvailable(): boolean {
  return Boolean(API_KEY);
}

export async function ask(
  ctx: AssembledContext,
  opts: { timeoutMs?: number } = {}
): Promise<Reply> {
  const timeoutMs = opts.timeoutMs ?? 20_000;

  if (process.env.CLAUDIO_MOCK_BRAIN === '1') {
    return mockReply(ctx.userPrompt);
  }

  const c = getClient();
  if (!c) {
    console.warn('[claude] no ANTHROPIC_API_KEY, fallback to mock');
    return mockReply(ctx.userPrompt);
  }

  try {
    const res = await Promise.race([
      c.messages.create({
        model: MODEL,
        max_tokens: 1024,
        system: ctx.systemPrompt,
        messages: [{ role: 'user', content: ctx.userPrompt }],
      }),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error(`claude timeout ${timeoutMs}ms`)), timeoutMs)
      ),
    ]);

    const text = res.content
      .map((b) => (b.type === 'text' ? b.text : ''))
      .join('')
      .trim();

    return parseReply(text);
  } catch (e) {
    console.warn('[claude] failed, fallback to mock:', (e as Error).message);
    return mockReply(ctx.userPrompt);
  }
}

function parseReply(text: string): Reply {
  const m = text.match(/\{[\s\S]*\}/);
  if (!m) {
    return {
      say: text.slice(0, 200),
      play: [],
      reason: 'unparsed',
      segue: '',
      _raw: text,
    };
  }
  try {
    const obj = JSON.parse(m[0]) as Partial<Reply>;
    return {
      say: obj.say ?? '',
      play: Array.isArray(obj.play) ? obj.play : [],
      reason: obj.reason ?? '',
      segue: obj.segue ?? '',
    };
  } catch {
    return { say: m[0], play: [], reason: 'json-parse-failed', segue: '' };
  }
}

function mockReply(userPrompt: string): Reply {
  const hint = userPrompt.slice(0, 40).replace(/\s+/g, ' ');
  return {
    say: `(mock brain) 收到上下文，长度 ${userPrompt.length}，这里是占位回应。`,
    play: [
      { title: '克卜勒', artist: '孙燕姿', reason: '日常默认温度合适' },
      { title: 'Weightless', artist: 'Marconi Union', reason: '过渡到平静' },
    ],
    reason: `mock brain echo: ${hint}`,
    segue: '一小时后再看节奏',
  };
}
