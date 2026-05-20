import type {
  NowPlaying,
  Plan,
  Reply,
  TasteBundle,
  Track,
} from './types';

async function jsonReq<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      'content-type': 'application/json',
      ...(init?.headers || {}),
    },
  });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return (await res.json()) as T;
}

export interface HealthEnv {
  claude: boolean;
  claude_baseurl: boolean;
  fish: boolean;
  fish_voice: boolean;
  weather: boolean;
  feishu: boolean;
  netease: boolean;
}

export interface Health {
  ok: boolean;
  uptime_s: number;
  env: HealthEnv;
  mock_brain: boolean;
}

export const api = {
  now: () => jsonReq<NowPlaying>('/api/now'),
  health: () => jsonReq<Health>('/api/health'),
  next: () => jsonReq<{ next: Track | null; source: string; position?: number }>('/api/next'),
  taste: () => jsonReq<TasteBundle>('/api/taste'),
  plan: () => jsonReq<Plan>('/api/plan/today'),
  chat: (text: string) =>
    jsonReq<Reply>('/api/chat', {
      method: 'POST',
      body: JSON.stringify({ text }),
    }),
  fire: (trigger: string) =>
    jsonReq<Reply>('/api/scheduler/fire', {
      method: 'POST',
      body: JSON.stringify({ trigger }),
    }),
};
