export interface Track {
  id?: number | string;
  title: string;
  artist: string;
  album?: string;
  url?: string;
  reason?: string;
}

export interface AudioRef {
  id: string;
  url: string;
  cached: boolean;
  mock?: boolean;
}

export interface Reply {
  say: string;
  play: Track[];
  reason: string;
  segue: string;
  audio?: AudioRef | null;
}

export interface NowPlaying {
  track: Track | null;
  say: string | null;
  started_at: number | null;
}

export interface Plan {
  date: string | null;
  items: Track[];
}

export interface TasteBundle {
  taste: string;
  routines: string;
  mood_rules: string;
  playlists: Record<string, { description: string; seeds: string[] }>;
}

export type WsMessage =
  | { type: 'hello'; payload: { ts: number }; ts: number }
  | { type: 'say'; payload: { say: string; audio?: AudioRef | null; source?: string }; ts: number }
  | { type: 'queue'; payload: { play: Track[]; source?: string }; ts: number }
  | { type: 'command'; payload: { action: string }; ts: number };
