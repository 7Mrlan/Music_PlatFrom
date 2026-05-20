import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as fish from '../lib/fish.js';
import type { AudioRef } from './types.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const cacheDir = path.resolve(__dirname, '..', 'cache', 'tts');

await fs.mkdir(cacheDir, { recursive: true });

function hashOf(text: string, voiceId = ''): string {
  return crypto.createHash('md5').update(`${voiceId}::${text}`).digest('hex');
}

export async function ensure(
  text: string,
  voiceId: string = process.env.FISH_VOICE_ID || ''
): Promise<AudioRef | null> {
  if (!text || !text.trim()) return null;
  const id = hashOf(text, voiceId);
  const file = path.join(cacheDir, `${id}.mp3`);
  const url = `/tts/${id}.mp3`;

  try {
    await fs.access(file);
    return { id, url, cached: true };
  } catch {
    /* miss */
  }

  const result = await fish.synthesize(text, voiceId);
  await fs.writeFile(file, result.bytes);
  return { id, url, cached: false, mock: result.mock === true };
}
