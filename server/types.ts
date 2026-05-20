export interface Track {
  id?: number | string;
  title: string;
  artist: string;
  album?: string;
  url?: string;
  reason?: string;
}

export interface Reply {
  say: string;
  play: Track[];
  reason: string;
  segue: string;
  _raw?: string;
}

export type Intent =
  | { kind: 'noop' }
  | { kind: 'command'; action: string }
  | { kind: 'music'; query: string }
  | { kind: 'chat'; text: string };

export interface NowPlaying {
  track: Track | null;
  say: string | null;
  started_at: number | null;
}

export interface Plan {
  date: string | null;
  items: Track[];
}

export interface Prefs {
  voice_id: string | null;
  city: string;
  upnp_target: string | null;
}

export interface Message {
  role: 'user' | 'assistant' | 'feedback';
  ts?: number;
  text?: string;
  intent?: Intent;
  trigger?: string;
  say?: string;
  play?: Track[];
  reason?: string;
  segue?: string;
  track?: Track;
  signal?: string;
  note?: string;
}

export interface PlayLog {
  ts?: number;
  track: Track;
  source: string;
}

export interface DbShape {
  messages: Message[];
  plays: PlayLog[];
  plan: Plan;
  prefs: Prefs;
  now: NowPlaying;
}

export interface AudioRef {
  id: string;
  url: string;
  cached: boolean;
  mock?: boolean;
}

export interface Weather {
  mock: boolean;
  city: string;
  temp?: number;
  feels_like?: number;
  desc?: string;
  humidity?: number;
  wind?: number;
}

export interface CalendarEvent {
  title: string;
  start: string;
  end: string;
}

export interface Calendar {
  mock: boolean;
  events: CalendarEvent[];
}

export interface ContextFragments {
  persona: string;
  user: {
    taste: string;
    routines: string;
    mood: string;
    playlists: string;
  };
  env: {
    now: string;
    local_time: string;
    weekday: string;
    weather: Weather | null;
    calendar: Calendar | null;
  };
  memory: {
    recent_plays: PlayLog[];
    recent_messages: Message[];
  };
  input: {
    trigger: string;
    user_input: string;
    tool_results: unknown[];
  };
  trace: {
    now_playing: NowPlaying;
    plan: Plan;
  };
}

export interface AssembledContext {
  systemPrompt: string;
  userPrompt: string;
  fragments: ContextFragments;
}
