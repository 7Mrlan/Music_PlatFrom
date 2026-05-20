import { useEffect, useState } from 'react';

const STATIONS = ['98.7', '101.5', '88.3', '92.1', '105.9', '98.7'];

export function FmTuner() {
  const [tick, setTick] = useState(0);
  const [station, setStation] = useState(STATIONS[0]);
  const [strength, setStrength] = useState(4);

  useEffect(() => {
    const id = setInterval(() => {
      setTick((t) => (t + 1) % 60);
    }, 200);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const seed = Math.floor(tick / 6) % STATIONS.length;
    setStation(STATIONS[seed]);
    setStrength(((tick * 7) % 5) + 1);
  }, [tick]);

  // 调谐针位置 0..100
  const needle = (tick * 1.7) % 100;

  return (
    <div className="grid grid-cols-1 md:grid-cols-[auto_1fr_auto] items-center gap-4">
      {/* freq display */}
      <div className="font-bitmap text-2xl tabular-nums text-primary text-glow flex items-baseline gap-1">
        <span>{station}</span>
        <span className="text-base text-muted">FM</span>
      </div>

      {/* dial */}
      <div className="relative h-6">
        <div className="absolute inset-0 border-2 border-ink" />
        <div className="absolute inset-y-0 left-0 right-0 flex items-center px-1">
          {Array.from({ length: 24 }).map((_, i) => (
            <span
              key={i}
              className="flex-1 h-1.5 mx-px"
              style={{
                backgroundColor:
                  i % 4 === 0 ? 'rgb(var(--ink))' : 'rgb(var(--ink) / 0.3)',
              }}
              aria-hidden="true"
            />
          ))}
        </div>
        <span
          className="absolute top-[-4px] bottom-[-4px] w-[2px] bg-primary"
          style={{
            left: `${needle}%`,
            transition: 'left 0.18s steps(3)',
            boxShadow: '0 0 6px rgb(var(--primary))',
          }}
          aria-hidden="true"
        />
      </div>

      {/* signal bars */}
      <div className="flex items-end gap-[2px] h-6" aria-label={`信号 ${strength} 格`}>
        {[1, 2, 3, 4, 5].map((i) => (
          <span
            key={i}
            className="w-[3px]"
            style={{
              height: `${i * 18}%`,
              backgroundColor:
                i <= strength ? 'rgb(var(--ok))' : 'rgb(var(--ink) / 0.2)',
              transition: 'background-color 0.12s steps(2)',
            }}
          />
        ))}
      </div>
    </div>
  );
}
