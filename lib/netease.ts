import type { Track } from '../server/types.js';

const BASE = process.env.NETEASE_API_BASE || '';

const mockSongs: Track[] = [
  { id: 1001, title: '克卜勒', artist: '孙燕姿', album: '是时候' },
  { id: 1002, title: '勇气', artist: '梁静茹', album: '勇气' },
  { id: 1003, title: 'River Flows in You', artist: 'Yiruma', album: 'First Love' },
  { id: 1004, title: '海阔天空', artist: 'Beyond', album: '海阔天空' },
  { id: 1005, title: 'Weightless', artist: 'Marconi Union', album: 'Weightless' },
];

async function call<T = unknown>(
  pathname: string,
  params: Record<string, string | number> = {}
): Promise<T | null> {
  if (!BASE) return null;
  const url = new URL(pathname, BASE);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, String(v));
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch (e) {
    console.warn('[netease] fallback to mock:', (e as Error).message);
    return null;
  }
}

interface NeteaseSong {
  id: number;
  name: string;
  artists?: { name: string }[];
  album?: { name: string };
}

export async function search(keyword: string, limit = 5): Promise<Track[]> {
  const data = await call<{ result?: { songs?: NeteaseSong[] } }>('/search', {
    keywords: keyword,
    limit,
  });
  if (data?.result?.songs) {
    return data.result.songs.map((s) => ({
      id: s.id,
      title: s.name,
      artist: s.artists?.map((a) => a.name).join(' / ') || '',
      album: s.album?.name,
    }));
  }
  return mockSongs
    .filter((s) =>
      [s.title, s.artist].some((x) =>
        x.toLowerCase().includes((keyword || '').toLowerCase())
      )
    )
    .slice(0, limit);
}

export async function songUrl(id: number | string): Promise<string> {
  const data = await call<{ data?: { url?: string }[] }>('/song/url', { id });
  if (data?.data?.[0]?.url) return data.data[0].url as string;
  return `mock://song/${id}.mp3`;
}

export async function lyric(id: number | string): Promise<string> {
  const data = await call<{ lrc?: { lyric?: string } }>('/lyric', { id });
  if (data?.lrc?.lyric) return data.lrc.lyric;
  return '[00:00.00] (mock 歌词不可用)';
}

export async function recommend(limit = 5): Promise<Track[]> {
  const data = await call<{ data?: { dailySongs?: NeteaseSong[] } }>(
    '/recommend/songs'
  );
  if (data?.data?.dailySongs) {
    return data.data.dailySongs.slice(0, limit).map((s) => ({
      id: s.id,
      title: s.name,
      artist: s.artists?.map((a) => a.name).join(' / ') || '',
      album: s.album?.name,
    }));
  }
  return mockSongs.slice(0, limit);
}
