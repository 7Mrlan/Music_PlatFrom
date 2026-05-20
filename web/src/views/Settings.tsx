import { useEffect, useState } from 'react';
import { api, type Health } from '../api';
import { useTheme } from '../useTheme';

const TRIGGERS = [
  { id: 'morning-show', label: '早间节目', hint: '09:00', icon: '☀' },
  { id: 'plan-day', label: '排今日节目单', hint: '07:00', icon: '✦' },
  { id: 'hour-mood-check', label: '小时情绪检查', hint: 'top of hour', icon: '◷' },
  { id: 'manual', label: '手动一段', hint: '随时', icon: '▶' },
];

export function Settings() {
  const [log, setLog] = useState<string[]>([]);
  const [health, setHealth] = useState<Health | null>(null);
  const { theme, set } = useTheme();

  useEffect(() => {
    let cancelled = false;
    const tick = () => {
      api
        .health()
        .then((h) => {
          if (!cancelled) setHealth(h);
        })
        .catch(() => {});
    };
    tick();
    const id = setInterval(tick, 5000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  async function fire(trigger: string) {
    setLog((l) => [`→ fire ${trigger}`, ...l].slice(0, 8));
    try {
      const reply = await api.fire(trigger);
      setLog((l) =>
        [
          `✓ ${trigger} · ${reply.play.length} tracks · "${reply.say.slice(0, 24)}…"`,
          ...l,
        ].slice(0, 8)
      );
    } catch (e) {
      setLog((l) => [`✗ ${trigger} · ${(e as Error).message}`, ...l].slice(0, 8));
    }
  }

  return (
    <article className="flex flex-col gap-6">
      <header className="pixel-card p-6 md:p-8">
        <p className="label-pixel text-primary">⚙ CONTROL&nbsp;ROOM</p>
        <h2 className="mt-4 font-display text-5xl tracking-tightest text-ink md:text-6xl">
          推一下，看看它怎么播
        </h2>
      </header>

      {/* THEME */}
      <section className="pixel-card p-6">
        <div className="flex items-center gap-3">
          <span className="label-pixel text-accent">◐ theme</span>
          <span className="h-px flex-1 bg-ink/30" aria-hidden="true" />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3" role="radiogroup" aria-label="主题选择">
          <button
            type="button"
            role="radio"
            aria-checked={theme === 'dark'}
            onClick={() => set('dark')}
            className={`pixel-btn justify-start ${theme === 'dark' ? 'pixel-btn-primary' : ''}`}
          >
            <span aria-hidden="true">◐</span> DARK · 酷
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={theme === 'light'}
            onClick={() => set('light')}
            className={`pixel-btn justify-start ${theme === 'light' ? 'pixel-btn-primary' : ''}`}
          >
            <span aria-hidden="true">◑</span> LIGHT · 淡雅
          </button>
        </div>
      </section>

      {/* HEALTH */}
      <section className="pixel-card p-6" aria-labelledby="health-label">
        <div className="flex items-center gap-3">
          <span id="health-label" className="label-pixel text-primary">▣ health</span>
          <span className="font-bitmap text-lg text-ink">环境状态</span>
          <span className="h-px flex-1 bg-ink/30" aria-hidden="true" />
          {health && (
            <span className="label-pixel text-muted">
              uptime&nbsp;{Math.floor(health.uptime_s / 60)}m{health.uptime_s % 60}s
            </span>
          )}
        </div>
        {!health ? (
          <p className="mt-4 font-bitmap text-lg text-muted">
            <span className="blink-cursor">PING</span>
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-2 md:grid-cols-2">
            <HealthRow label="Claude key" ok={health.env.claude} hint={!health.env.claude_baseurl ? '记得填 BASE_URL' : ''} />
            <HealthRow label="Claude baseURL" ok={health.env.claude_baseurl} />
            <HealthRow label="Fish key" ok={health.env.fish} hint={!health.env.fish_voice ? '记得填 VOICE_ID' : ''} />
            <HealthRow label="Fish voice id" ok={health.env.fish_voice} />
            <HealthRow label="OpenWeather" ok={health.env.weather} />
            <HealthRow label="飞书" ok={health.env.feishu} hint={health.env.feishu ? '' : '可选 · 不接走 mock'} />
            <HealthRow label="网易云本地服务" ok={health.env.netease} hint={health.env.netease ? '' : '可选 · 不接走 mock'} />
            <HealthRow label="大脑模式" ok={!health.mock_brain} hint={health.mock_brain ? 'mock 中' : 'live'} />
          </div>
        )}
      </section>

      {/* HEALTH */}
      <section className="pixel-card p-6" aria-labelledby="health-label">
        <div className="flex items-center gap-3">
          <span id="health-label" className="label-pixel text-primary">▣ health</span>
          <span className="font-bitmap text-lg text-ink">环境状态</span>
          <span className="h-px flex-1 bg-ink/30" aria-hidden="true" />
          {health && (
            <span className="label-pixel text-muted">
              uptime&nbsp;{Math.floor(health.uptime_s / 60)}m{health.uptime_s % 60}s
            </span>
          )}
        </div>
        {!health ? (
          <p className="mt-4 font-bitmap text-lg text-muted">
            <span className="blink-cursor">PING</span>
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-2 md:grid-cols-2">
            <HealthRow
              label="Claude key"
              ok={health.env.claude}
              hint={!health.env.claude_baseurl ? '记得填 BASE_URL' : ''}
            />
            <HealthRow label="Claude baseURL" ok={health.env.claude_baseurl} />
            <HealthRow
              label="Fish key"
              ok={health.env.fish}
              hint={!health.env.fish_voice ? '记得填 VOICE_ID' : ''}
            />
            <HealthRow label="Fish voice id" ok={health.env.fish_voice} />
            <HealthRow label="OpenWeather" ok={health.env.weather} />
            <HealthRow
              label="飞书"
              ok={health.env.feishu}
              hint={health.env.feishu ? '' : '可选 · 不接走 mock'}
            />
            <HealthRow
              label="网易云本地服务"
              ok={health.env.netease}
              hint={health.env.netease ? '' : '可选 · 不接走 mock'}
            />
            <HealthRow
              label="大脑模式"
              ok={!health.mock_brain}
              hint={health.mock_brain ? 'mock 中' : 'live'}
            />
          </div>
        )}
      </section>

      {/* TRIGGERS */}
      <section className="pixel-card p-6">
        <div className="flex items-center gap-3">
          <span className="label-pixel text-primary">▶ triggers</span>
          <span className="font-bitmap text-lg text-ink">手动触发调度器</span>
          <span className="h-px flex-1 bg-ink/30" aria-hidden="true" />
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {TRIGGERS.map((t) => (
            <button
              key={t.id}
              onClick={() => void fire(t.id)}
              className="pixel-card flex items-center gap-3 p-4 text-left transition-transform hover:translate-x-[-2px] hover:translate-y-[-2px]"
            >
              <span className="text-2xl text-primary" aria-hidden="true">
                {t.icon}
              </span>
              <span className="flex-1">
                <span className="block font-display text-2xl tracking-tightest text-ink">
                  {t.label}
                </span>
                <span className="block label-pixel text-muted">{t.id}</span>
              </span>
              <span className="font-bitmap text-base text-accent">{t.hint}</span>
            </button>
          ))}
        </div>
      </section>

      {/* LOG */}
      <section className="pixel-card p-6">
        <div className="flex items-center gap-3">
          <span className="label-pixel text-accent">▣ log</span>
          <span className="font-bitmap text-lg text-ink">最近调用</span>
          <span className="h-px flex-1 bg-ink/30" aria-hidden="true" />
        </div>
        <ol className="mt-4 flex flex-col gap-1 font-bitmap text-base">
          {log.length === 0 && <li className="text-muted">(空)</li>}
          {log.map((line, i) => (
            <li
              key={i}
              className={
                line.startsWith('✓')
                  ? 'text-ok'
                  : line.startsWith('✗')
                  ? 'text-primary'
                  : 'text-muted'
              }
            >
              {line}
            </li>
          ))}
        </ol>
      </section>

      {/* STACK */}
      <section className="pixel-card p-6">
        <div className="flex items-center gap-3">
          <span className="label-pixel text-primary">▧ stack</span>
          <span className="font-bitmap text-lg text-ink">技术栈</span>
          <span className="h-px flex-1 bg-ink/30" aria-hidden="true" />
        </div>
        <dl className="mt-4 grid grid-cols-[6rem_1fr] gap-y-3 font-bitmap text-lg">
          <dt className="label-pixel self-center text-muted">brain</dt>
          <dd className="text-ink">Anthropic SDK · 中转 baseURL</dd>
          <dt className="label-pixel self-center text-muted">tts</dt>
          <dd className="text-ink">Fish Audio · md5 缓存</dd>
          <dt className="label-pixel self-center text-muted">music</dt>
          <dd className="text-ink">NeteaseCloudMusicApi (本地)</dd>
          <dt className="label-pixel self-center text-muted">env</dt>
          <dd className="text-ink">OpenWeather · 飞书日程</dd>
          <dt className="label-pixel self-center text-muted">cast</dt>
          <dd className="text-ink">UPnP / DLNA (mock 中)</dd>
        </dl>
      </section>
    </article>
  );
}

function HealthRow({
  label,
  ok,
  hint,
}: {
  label: string;
  ok: boolean;
  hint?: string;
}) {
  return (
    <div
      className="flex items-center gap-3 border-2 border-ink/20 px-3 py-2"
      style={{ borderColor: ok ? 'rgb(var(--ok) / 0.5)' : 'rgb(var(--ink) / 0.2)' }}
    >
      <span
        className="inline-block h-3 w-3 shrink-0"
        style={{
          backgroundColor: ok ? 'rgb(var(--ok))' : 'rgb(var(--muted))',
          boxShadow: ok ? '0 0 6px rgb(var(--ok))' : 'none',
        }}
        aria-hidden="true"
      />
      <span className="font-bitmap text-lg text-ink flex-1">{label}</span>
      <span className={`label-pixel ${ok ? 'text-ok' : 'text-muted'}`}>
        {ok ? 'ON' : 'OFF'}
      </span>
      {hint && (
        <span className="label-pixel text-accent hidden md:inline">{hint}</span>
      )}
    </div>
  );
}
