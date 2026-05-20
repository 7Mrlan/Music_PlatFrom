import type { Calendar } from '../server/types.js';

const APP_ID = process.env.FEISHU_APP_ID || '';
const APP_SECRET = process.env.FEISHU_APP_SECRET || '';
const TOKEN_URL =
  'https://open.feishu.cn/open-apis/auth/v3/tenant_access_token/internal';
const EVENTS_URL =
  'https://open.feishu.cn/open-apis/calendar/v4/calendars/primary/events';

let cachedToken: { value: string | null; exp: number } = { value: null, exp: 0 };

async function getToken(): Promise<string> {
  if (cachedToken.value && Date.now() < cachedToken.exp) return cachedToken.value;
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ app_id: APP_ID, app_secret: APP_SECRET }),
    signal: AbortSignal.timeout(5000),
  });
  const j = (await res.json()) as { code: number; msg?: string; tenant_access_token?: string; expire?: number };
  if (j.code !== 0) throw new Error(`feishu auth: ${j.msg}`);
  cachedToken = {
    value: j.tenant_access_token!,
    exp: Date.now() + ((j.expire ?? 7200) - 60) * 1000,
  };
  return cachedToken.value!;
}

interface FeishuEvent {
  summary?: string;
  start_time?: { timestamp?: string };
  end_time?: { timestamp?: string };
}

export async function todayEvents(): Promise<Calendar> {
  if (!APP_ID || !APP_SECRET) {
    return {
      mock: true,
      events: [
        { title: '团队周会', start: '10:00', end: '11:00' },
        { title: '深度工作', start: '14:00', end: '17:00' },
      ],
    };
  }

  try {
    const token = await getToken();
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);

    const url = new URL(EVENTS_URL);
    url.searchParams.set('start_time', String(Math.floor(start.getTime() / 1000)));
    url.searchParams.set('end_time', String(Math.floor(end.getTime() / 1000)));

    const res = await fetch(url, {
      headers: { authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(5000),
    });
    const j = (await res.json()) as { data?: { items?: FeishuEvent[] } };
    const events = (j.data?.items || []).map((e) => ({
      title: e.summary || '(无标题)',
      start: new Date(Number(e.start_time?.timestamp) * 1000)
        .toTimeString()
        .slice(0, 5),
      end: new Date(Number(e.end_time?.timestamp) * 1000)
        .toTimeString()
        .slice(0, 5),
    }));
    return { mock: false, events };
  } catch (e) {
    console.warn('[feishu] fallback to mock:', (e as Error).message);
    return { mock: true, events: [] };
  }
}
