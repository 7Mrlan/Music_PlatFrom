import { assemble } from './context.js';
import * as claude from './claude.js';
import * as tts from './tts.js';
import { state } from './state.js';
import { broadcast } from './ws.js';
import type { Reply } from './types.js';

const fired = new Set<string>();

function key(name: string, date: Date): string {
  return `${name}@${date.toISOString().slice(0, 13)}`;
}

function keyDay(name: string, date: Date): string {
  return `${name}@${date.toISOString().slice(0, 10)}`;
}

async function runTrigger(trigger: string): Promise<Reply> {
  console.log('[scheduler] trigger:', trigger);
  const ctx = await assemble({ trigger });
  const reply = await claude.ask(ctx);
  await state.append('messages', { role: 'assistant', trigger, ...reply });

  let audio = null;
  if (reply.say) {
    try {
      audio = await tts.ensure(reply.say);
    } catch (e) {
      console.warn('[scheduler] tts failed:', (e as Error).message);
    }
  }

  if (reply.play?.length) {
    await state.setPlan(new Date().toISOString().slice(0, 10), reply.play);
    broadcast('queue', { play: reply.play, source: trigger });
  }
  if (reply.say) {
    broadcast('say', { say: reply.say, audio, source: trigger });
  }
  return reply;
}

function tick(): void {
  const now = new Date();
  const h = now.getHours();
  const m = now.getMinutes();

  if (h === 7 && m === 0) {
    const k = keyDay('plan-day', now);
    if (!fired.has(k)) {
      fired.add(k);
      runTrigger('plan-day').catch((e) => console.error(e));
    }
  }

  if (h === 9 && m === 0) {
    const k = keyDay('morning-show', now);
    if (!fired.has(k)) {
      fired.add(k);
      runTrigger('morning-show').catch((e) => console.error(e));
    }
  }

  if (m === 0) {
    const k = key('hour-mood-check', now);
    if (!fired.has(k)) {
      fired.add(k);
      runTrigger('hour-mood-check').catch((e) => console.error(e));
    }
  }
}

let timer: NodeJS.Timeout | null = null;

export function start(): void {
  if (timer) return;
  console.log('[scheduler] started');
  tick();
  timer = setInterval(tick, 60_000);
}

export function stop(): void {
  if (timer) clearInterval(timer);
  timer = null;
}

export async function fireNow(trigger = 'manual'): Promise<Reply> {
  return runTrigger(trigger);
}
