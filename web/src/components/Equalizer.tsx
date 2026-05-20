import { useEffect, useState } from 'react';

interface Props {
  active: boolean;
  bars?: number;
}

export function Equalizer({ active, bars = 5 }: Props) {
  const [seed, setSeed] = useState(0);
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setSeed((s) => s + 1), 220);
    return () => clearInterval(id);
  }, [active]);

  const heights = Array.from({ length: bars }, (_, i) => {
    const phase = (seed + i * 2) % 5;
    return active ? 30 + phase * 16 : 18;
  });

  return (
    <div
      role="img"
      aria-label={active ? '正在播放' : '暂停'}
      className="inline-flex items-end gap-[3px] h-6"
    >
      {heights.map((h, i) => (
        <span
          key={i}
          className="w-[4px] bg-primary"
          style={{
            height: `${h}%`,
            transition: 'height 0.18s steps(3)',
          }}
        />
      ))}
    </div>
  );
}
