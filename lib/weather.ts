import type { Weather } from '../server/types.js';

const KEY = process.env.OPENWEATHER_KEY || '';
const DEFAULT_CITY = process.env.OPENWEATHER_CITY || 'Shanghai';

interface OWResponse {
  main?: { temp?: number; feels_like?: number; humidity?: number };
  weather?: { description?: string }[];
  wind?: { speed?: number };
}

export async function today(city: string = DEFAULT_CITY): Promise<Weather> {
  if (!KEY) {
    return {
      mock: true,
      city,
      temp: 22,
      feels_like: 22,
      desc: '多云',
      humidity: 65,
      wind: 2.1,
    };
  }

  const url = new URL('https://api.openweathermap.org/data/2.5/weather');
  url.searchParams.set('q', city);
  url.searchParams.set('appid', KEY);
  url.searchParams.set('units', 'metric');
  url.searchParams.set('lang', 'zh_cn');

  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) throw new Error(`openweather ${res.status}`);
    const j = (await res.json()) as OWResponse;
    return {
      mock: false,
      city,
      temp: j.main?.temp,
      feels_like: j.main?.feels_like,
      desc: j.weather?.[0]?.description,
      humidity: j.main?.humidity,
      wind: j.wind?.speed,
    };
  } catch (e) {
    console.warn('[weather] fallback to mock:', (e as Error).message);
    return { mock: true, city, temp: 22, desc: '多云' };
  }
}
