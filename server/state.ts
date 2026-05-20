import { Low } from 'lowdb';
import { JSONFile } from 'lowdb/node';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import type {
  DbShape,
  Message,
  NowPlaying,
  PlayLog,
  Plan,
  Prefs,
  Track,
} from './types.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbFile = path.resolve(__dirname, '..', 'data', 'state.json');

if (!fs.existsSync(path.dirname(dbFile))) {
  fs.mkdirSync(path.dirname(dbFile), { recursive: true });
}

const defaultData: DbShape = {
  messages: [],
  plays: [],
  plan: { date: null, items: [] },
  prefs: {
    voice_id: null,
    city: 'Shanghai',
    upnp_target: null,
  },
  now: {
    track: null,
    say: null,
    started_at: null,
  },
};

const adapter = new JSONFile<DbShape>(dbFile);
const db = new Low<DbShape>(adapter, defaultData);

await db.read();
db.data ||= defaultData;
await db.write();

type Bucket = 'messages' | 'plays';
type BucketItem<B extends Bucket> = B extends 'messages' ? Message : PlayLog;

export const state = {
  get raw(): DbShape {
    return db.data;
  },

  async append<B extends Bucket>(bucket: B, item: BucketItem<B>): Promise<void> {
    const stamped = { ...(item as object), ts: Date.now() } as BucketItem<B>;
    (db.data[bucket] as BucketItem<B>[]).push(stamped);
    await db.write();
  },

  async setNow(track: Track | null, say: string | null): Promise<void> {
    db.data.now = { track, say, started_at: track ? Date.now() : null };
    await db.write();
  },

  async setPlan(date: string, items: Track[]): Promise<void> {
    db.data.plan = { date, items };
    await db.write();
  },

  async setPrefs(patch: Partial<Prefs>): Promise<void> {
    db.data.prefs = { ...db.data.prefs, ...patch };
    await db.write();
  },

  async recentPlays(limit = 20): Promise<PlayLog[]> {
    return db.data.plays.slice(-limit);
  },

  async recentMessages(limit = 20): Promise<Message[]> {
    return db.data.messages.slice(-limit);
  },
};
