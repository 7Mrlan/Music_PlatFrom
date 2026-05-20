const KEY = process.env.FISH_API_KEY || '';
const VOICE_ID = process.env.FISH_VOICE_ID || '';
const ENDPOINT = 'https://api.fish.audio/v1/tts';

export interface SynthesizeResult {
  mock: boolean;
  bytes: Buffer;
  contentType: string;
  text?: string;
}

export function isAvailable(): boolean {
  return Boolean(KEY);
}

export async function synthesize(
  text: string,
  voiceId: string = VOICE_ID
): Promise<SynthesizeResult> {
  if (!KEY) {
    return {
      mock: true,
      text,
      bytes: Buffer.from(`MOCK_TTS:${text}`),
      contentType: 'audio/mpeg',
    };
  }

  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${KEY}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      text,
      reference_id: voiceId || undefined,
      format: 'mp3',
    }),
    signal: AbortSignal.timeout(20000),
  });

  if (!res.ok) {
    const msg = await res.text().catch(() => res.statusText);
    console.warn(`[fish] ${res.status}: ${msg} — fallback to mock`);
    return {
      mock: true,
      text,
      bytes: Buffer.from(`MOCK_TTS_FALLBACK_${res.status}:${text}`),
      contentType: 'audio/mpeg',
    };
  }

  const buf = Buffer.from(await res.arrayBuffer());
  return { mock: false, bytes: buf, contentType: 'audio/mpeg' };
}
