import { NavLink, Route, Routes } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Player } from './views/Player';
import { Profile } from './views/Profile';
import { Settings } from './views/Settings';
import { ThemeToggle } from './components/ThemeToggle';
import { CassetteSpool } from './components/CassetteSpool';
import { PixelCat } from './components/PixelCat';

const timeFmt = new Intl.DateTimeFormat('zh-CN', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
});

function Clock() {
  const [t, setT] = useState(() => timeFmt.format(new Date()));
  useEffect(() => {
    const id = setInterval(() => setT(timeFmt.format(new Date())), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span
      className="font-bitmap text-xl tabular-nums text-glow"
      aria-label={`当前时间 ${t}`}
    >
      {t}
    </span>
  );
}

function NavItem({
  to,
  label,
  idx,
}: {
  to: string;
  label: string;
  idx: string;
}) {
  return (
    <NavLink
      to={to}
      end
      className={({ isActive }) =>
        [
          'group relative flex items-center gap-3 px-3 py-2 transition-colors',
          'border-2 border-transparent',
          isActive
            ? 'bg-ink text-bg border-ink'
            : 'text-ink hover:border-ink',
        ].join(' ')
      }
    >
      {({ isActive }) => (
        <>
          <span
            aria-hidden="true"
            className={`label-pixel ${isActive ? 'text-bg' : 'text-primary'}`}
          >
            {idx}
          </span>
          <span className="font-bitmap text-2xl uppercase tracking-wider">
            {label}
          </span>
          {isActive && (
            <span aria-hidden="true" className="ml-auto text-primary">
              ▸
            </span>
          )}
        </>
      )}
    </NavLink>
  );
}

export default function App() {
  return (
    <div className="min-h-dvh crt-scanlines">
      <div className="mx-auto grid min-h-dvh max-w-[1280px] grid-cols-12 gap-8 px-6 py-8 md:px-12 md:py-12 lg:gap-10 lg:px-16">
        <aside className="col-span-12 md:col-span-3 md:sticky md:top-12 md:self-start">
          <div className="pixel-card grain p-5">
            <header className="mb-6">
              <div className="flex items-center justify-between gap-2">
                <CassetteSpool spinning />
                <ThemeToggle />
              </div>
              <h1 className="mt-4 font-display text-5xl tracking-tightest text-ink">
                Claudio
              </h1>
              <p className="label-pixel mt-2 text-muted">
                personal&nbsp;radio<span className="blink-cursor" />
              </p>
            </header>

            <nav aria-label="主导航" className="flex flex-col gap-1">
              <NavItem to="/" label="Player" idx="01" />
              <NavItem to="/profile" label="Profile" idx="02" />
              <NavItem to="/settings" label="Settings" idx="03" />
            </nav>

            <div className="mt-6 border-t-2 border-ink pt-4">
              <div className="flex items-center justify-between">
                <span className="label-pixel text-muted">CLOCK</span>
                <Clock />
              </div>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-1">
              <span className="label-pixel text-muted">SRV</span>
              <span className="col-span-2 font-bitmap text-base text-ok">
                :8080 OK
              </span>
              <span className="label-pixel text-muted">WS</span>
              <span className="col-span-2 font-bitmap text-base text-ok">
                /stream LIVE
              </span>
              <span className="label-pixel text-muted">AI</span>
              <span className="col-span-2 font-bitmap text-base text-primary">
                claude.online
              </span>
            </div>

            <div className="mt-6 border-t-2 border-ink pt-4">
              <div className="flex items-end justify-between gap-2">
                <div>
                  <p className="label-pixel text-muted">STUDIO&nbsp;CAT</p>
                  <p className="mt-1 font-bitmap text-sm text-accent">
                    sleepy<span className="blink-cursor" />
                  </p>
                </div>
                <div className="float-soft">
                  <PixelCat />
                </div>
              </div>
              <div className="mt-2 flex gap-1" aria-hidden="true">
                {Array.from({ length: 12 }).map((_, i) => (
                  <span
                    key={i}
                    className="h-1 flex-1"
                    style={{
                      backgroundColor:
                        i % 3 === 0 ? 'rgb(var(--primary))' : 'rgb(var(--ink) / 0.2)',
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </aside>

        <main className="col-span-12 md:col-span-9">
          <Routes>
            <Route path="/" element={<Player />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
