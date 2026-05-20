import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { api } from '../api';
import { useStream } from '../useStream';
import { Spectrum } from '../components/Spectrum';
import { TransportControls } from '../components/TransportControls';
import { AudioProgress } from '../components/AudioProgress';
import { DjBubble } from '../components/DjBubble';
import { FmTuner } from '../components/FmTuner';
import type { AudioRef, NowPlaying, Track } from '../types';

const timeFmt = new Intl.DateTimeFormat('zh-CN', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

export function Player() {
  const [now, setNow] = useState<NowPlaying | null>(null);
  const [say, setSay] = useState<string>('');
  const [audio, setAudio] = useState<AudioRef | null>(null);
  const [queue, setQueue] = useState<Track[]>([]);
  const [nextUp, setNextUp] = useState<Track | null>(null);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(() => timeFmt.format(new Date()));
  const [pos, setPos] = useState(0);
  const [dur, setDur] = useState(0);
  const [embedded, setEmbedded] = useState<Track | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const prefetchAudioRef = useRef<HTMLAudioElement>(null);
  const reduceMotion = useReducedMotion();

  const connected = useStream((msg) => {
    if (msg.type === 'say') {
      setSay(msg.payload.say);
      if (msg.payload.audio) setAudio(msg.payload.audio);
    } else if (msg.type === 'queue') {
      setQueue(msg.payload.play);
      if (msg.payload.play[0]) setEmbedded(msg.payload.play[0]);
    }
  });

  useEffect(() => {
    api.now().then(setNow).catch(() => {});
    api.plan().then((p) => setQueue(p.items || [])).catch(() => {});
  }, []);

  useEffect(() => {
    const id = setInterval(() => setTime(timeFmt.format(new Date())), 30_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const el = audioRef.current;
    if (!el || !audio?.url) return;
    el.src = audio.url;
    el.play().catch(() => {});
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onTime = () => {
      setPos(el.currentTime);
      setDur(isFinite(el.duration) ? el.duration : 0);
    };
    const onLoaded = () => setDur(isFinite(el.duration) ? el.duration : 0);
    el.addEventListener('play', onPlay);
    el.addEventListener('pause', onPause);
    el.addEventListener('ended', onPause);
    el.addEventListener('timeupdate', onTime);
    el.addEventListener('loadedmetadata', onLoaded);
    return () => {
      el.removeEventListener('play', onPlay);
      el.removeEventListener('pause', onPause);
      el.removeEventListener('ended', onPause);
      el.removeEventListener('timeupdate', onTime);
      el.removeEventListener('loadedmetadata', onLoaded);
    };
  }, [audio]);

  // prefetch 10s
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    let prefetched = false;
    function onTimeUpdate() {
      if (!el || prefetched || !el.duration) return;
      if (el.duration - el.currentTime < 10) {
        prefetched = true;
        api
          .next()
          .then(({ next }) => {
            setNextUp(next);
            if (next?.url && prefetchAudioRef.current) {
              prefetchAudioRef.current.src = next.url;
              prefetchAudioRef.current.load();
            }
          })
          .catch(() => {});
      }
    }
    el.addEventListener('timeupdate', onTimeUpdate);
    return () => el.removeEventListener('timeupdate', onTimeUpdate);
  }, [audio]);

  async function send(text: string) {
    if (!text.trim() || busy) return;
    setBusy(true);
    try {
      const reply = await api.chat(text);
      setSay(reply.say);
      if (reply.audio) setAudio(reply.audio);
      if (reply.play.length) {
        setQueue(reply.play);
        setEmbedded(reply.play[0]);
      }
      setInput('');
    } catch (e) {
      setSay(`(连接异常) ${(e as Error).message}`);
    } finally {
      setBusy(false);
    }
  }

  function togglePlay() {
    const el = audioRef.current;
    if (!el || !audio?.url) return;
    if (el.paused) el.play().catch(() => {});
    else el.pause();
  }

  function seekTo(t: number) {
    const el = audioRef.current;
    if (!el) return;
    el.currentTime = t;
    setPos(t);
  }

  const trans = reduceMotion
    ? { duration: 0 }
    : { duration: 0.18, ease: 'easeOut' as const };

  return (
    <article className="flex flex-col gap-6">
      {/* TOP — FM TUNER */}
      <header className="pixel-card grain p-5 md:p-6">
        <div className="flex items-center gap-3 mb-2">
          <span
            className="inline-block h-3 w-3 bg-primary"
            style={{
              boxShadow: connected ? '0 0 8px rgb(var(--primary))' : 'none',
              opacity: connected ? 1 : 0.3,
            }}
            aria-hidden="true"
          />
          <span className="label-pixel text-primary">● ON&nbsp;AIR</span>
          <span className="label-bitmap text-ink" aria-live="polite">
            {connected ? "TIM'RADIO · CLAUDIO FM" : 'off air'}
          </span>
          <span className="ml-auto editorial-stamp hidden md:inline">
            EP.{String(queue.length || 1).padStart(3, '0')}&nbsp;·&nbsp;{time}
          </span>
        </div>
        <div className="hairline mb-4" aria-hidden="true" />
        <FmTuner />
      </header>

      {/* NOW PLAYING — 大频谱 + 大字 + 三键控制 */}
      <section
        className="pixel-card grain relative overflow-hidden p-7 md:p-10"
        aria-labelledby="now-label"
      >
        <div className="absolute inset-0 -z-0 opacity-[0.04]" aria-hidden="true">
          <div
            className="h-full w-full"
            style={{
              backgroundImage:
                'radial-gradient(rgb(var(--ink)) 1px, transparent 1px)',
              backgroundSize: '8px 8px',
            }}
          />
        </div>

        <div className="relative flex flex-wrap items-center gap-3">
          <span id="now-label" className="label-pixel text-primary">
            ▶ NOW&nbsp;PLAYING
          </span>
          <span className="label-bitmap text-muted">
            track&nbsp;
            {queue.findIndex((t) => t.title === now?.track?.title) + 1 || '—'}
            /{queue.length || '—'}
          </span>
          <span className="ml-auto editorial-stamp">
            FM&nbsp;·&nbsp;{playing ? 'LIVE' : 'STAND BY'}
          </span>
        </div>

        {/* 频谱主视觉 */}
        <div className="relative mt-5">
          <Spectrum active={playing} bars={36} />
        </div>

        <h2 className="relative mt-6 font-display text-5xl leading-[0.92] tracking-tightest text-ink md:text-7xl text-glow">
          {now?.track?.title ?? <span className="italic text-muted">stand&nbsp;by</span>}
        </h2>
        <p className="relative mt-3 font-display italic text-xl text-muted md:text-2xl">
          {now?.track?.artist ?? '广播即将开始'}
        </p>

        {now?.track?.album && (
          <p className="relative mt-2 label-pixel text-muted">
            ALBUM&nbsp;·&nbsp;
            <span className="font-bitmap normal-case text-ink">
              {now.track.album}
            </span>
          </p>
        )}

        {/* 进度条 */}
        <div className="relative mt-6">
          <AudioProgress current={pos} duration={dur} onSeek={seekTo} />
        </div>

        {/* 三键控制 */}
        <div className="relative mt-5">
          <TransportControls
            playing={playing}
            onTogglePlay={togglePlay}
            onPrev={() => {
              const el = audioRef.current;
              if (el) el.currentTime = Math.max(0, el.currentTime - 10);
            }}
            onNext={() => {
              const el = audioRef.current;
              if (el && el.duration) el.currentTime = Math.min(el.duration, el.currentTime + 10);
            }}
            disabled={!audio?.url}
          />
        </div>
      </section>

      {/* DJ SAY — 气泡 + 内嵌曲卡 */}
      <section aria-labelledby="say-label">
        <h3 id="say-label" className="sr-only">
          DJ 旁白
        </h3>
        <div aria-live="polite" aria-atomic="true">
          <AnimatePresence mode="wait">
            <motion.div
              key={say || 'placeholder'}
              initial={reduceMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
              transition={trans}
            >
              <DjBubble
                text={
                  say || (
                    <span className="text-muted">
                      等候中。先说一句话试试，比如：今天有点累。
                    </span>
                  )
                }
                embeddedTrack={embedded}
                audioRight={
                  audio?.url ? (
                    <span className="ml-auto editorial-stamp">
                      {audio.cached ? 'CACHED' : audio.mock ? 'MOCK' : 'FRESH'}
                    </span>
                  ) : null
                }
                meta={
                  nextUp ? (
                    <>
                      ⏭ NEXT&nbsp;CUED&nbsp;·&nbsp;
                      <span className="font-bitmap normal-case text-ink">
                        {nextUp.title}
                      </span>
                    </>
                  ) : null
                }
              />
            </motion.div>
          </AnimatePresence>
        </div>
        <audio
          ref={audioRef}
          aria-label="DJ 旁白音频"
          preload="auto"
          className="hidden"
        />
        <audio ref={prefetchAudioRef} aria-hidden="true" preload="auto" className="hidden" />
      </section>

      {/* QUEUE */}
      <section className="pixel-card grain p-6 md:p-7" aria-labelledby="queue-label">
        <div className="flex items-center gap-3 mb-4">
          <span id="queue-label" className="label-pixel text-primary">
            ▤ QUEUE
          </span>
          <span className="editorial-stamp">{queue.length} TRACKS</span>
          <span className="hairline flex-1" aria-hidden="true" />
        </div>
        <ol className="flex flex-col" aria-live="polite">
          {queue.length === 0 && (
            <li className="font-bitmap text-lg text-muted py-4">empty&nbsp;·&nbsp;暂无队列</li>
          )}
          {queue.map((t, i) => (
            <motion.li
              key={`${t.title}-${i}`}
              initial={reduceMotion ? false : { opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={
                reduceMotion ? { duration: 0 } : { delay: i * 0.06, duration: 0.18, ease: 'easeOut' }
              }
              className="group grid grid-cols-[3.5rem_1fr_auto] items-center gap-4 border-b-2 border-ink/10 py-3 last:border-b-0 transition-colors hover:bg-ink/[0.03]"
            >
              <span
                className="label-pixel text-primary tabular-nums group-hover:hidden"
                aria-hidden="true"
              >
                {String(i + 1).padStart(2, '0')}
              </span>
              <span
                className="hidden label-pixel text-accent tabular-nums group-hover:inline"
                aria-hidden="true"
              >
                ▶
              </span>
              <div className="min-w-0">
                <p className="font-display text-2xl tracking-tightest text-ink truncate">
                  {t.title}
                </p>
                <p className="font-bitmap text-base text-muted truncate">
                  <span className="sr-only">艺人：</span>
                  {t.artist}
                  {t.reason && (
                    <span className="ml-2 text-accent normal-case">
                      // {t.reason}
                    </span>
                  )}
                </p>
              </div>
              <span className="label-pixel text-muted tabular-nums">
                {String(i + 1).padStart(2, '0')}/
                {String(queue.length).padStart(2, '0')}
              </span>
            </motion.li>
          ))}
        </ol>
      </section>

      {/* CHAT INPUT — sticky bottom */}
      <section className="sticky bottom-4 mt-auto" aria-labelledby="chat-label">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void send(input);
          }}
          className="pixel-card flex items-stretch gap-2 p-2"
        >
          <label
            id="chat-label"
            htmlFor="chat-input"
            className="flex items-center px-2 label-pixel text-primary"
          >
            REQUEST_
          </label>
          <input
            id="chat-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="告诉 Claudio 你想听什么"
            autoComplete="off"
            className="pixel-input flex-1 !border-0 !shadow-none focus:!shadow-none"
          />
          <button
            type="submit"
            disabled={busy}
            aria-label={busy ? '发送中' : '发送'}
            className="pixel-btn pixel-btn-primary !min-w-[88px] justify-center"
          >
            {busy ? (
              <span className="blink-cursor">SEND</span>
            ) : (
              <>
                SEND <span aria-hidden="true">▸</span>
              </>
            )}
          </button>
        </form>
      </section>
    </article>
  );
}
