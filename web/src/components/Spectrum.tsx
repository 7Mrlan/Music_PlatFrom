import { useEffect, useRef, useState } from 'react';

interface Props {
  active: boolean;
  bars?: number;
  mirror?: boolean;
}

export function Spectrum({ active, bars = 36, mirror = true }: Props) {
  const [seed, setSeed] = useState(0);
  const heightsRef = useRef<number[]>(Array.from({ length: bars }, () => 0.3));

  useEffect(() => {
    if (!active) {
      heightsRef.current = heightsRef.current.map(() => 0.18);
      setSeed((s) => s + 1);
      return;
    }
    let raf = 0;
    let last = 0;
    const tick = (t: number) => {
      if (t - last > 90) {
        last = t;
        heightsRef.current = heightsRef.current.map((prev, i) => {
          const center = bars / 2;
          const dist = Math.abs(i - center) / center;
          const bias = 1 - dist * 0.45;
          const next = Math.random() * bias;
          return prev * 0.55 + next * 0.45;
        });
        setSeed((s) => s + 1);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, bars]);

  const heights = heightsRef.current;

  return (
    <div
      role="img"
      aria-label={active ? '频谱正在跳动' : '频谱静止'}
      className="select-none"
    >
      <div className="flex items-end gap-[3px] h-16 md:h-20">
        {heights.map((h, i) => (
          <span
            key={`a-${i}-${seed}`}
            className="flex-1 bg-primary"
            style={{
              height: `${Math.max(8, h * 100)}%`,
              transition: 'height 0.12s steps(3)',
              imageRendering: 'pixelated',
            }}
          />
        ))}
      </div>
      {mirror && (
        <div className="flex items-start gap-[3px] h-6 md:h-8 opacity-30">
          {heights.map((h, i) => (
            <span
              key={`b-${i}-${seed}`}
              className="flex-1 bg-primary"
              style={{
                height: `${Math.max(4, h * 50)}%`,
                transition: 'height 0.12s steps(3)',
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
