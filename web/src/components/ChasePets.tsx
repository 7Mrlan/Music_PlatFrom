import { useEffect, useState } from 'react';

interface Props {
  active?: boolean;
}

export function ChasePets({ active = true }: Props) {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setT((n) => (n + 1) % 100), 80);
    return () => clearInterval(id);
  }, [active]);

  // 沿矩形周长行进 0..1
  const a = (t / 100);
  const b = ((t + 8) / 100) % 1; // 第二只略落后

  function pos(p: number) {
    if (p < 0.25) return { x: 4 + p * 4 * 92, y: 0 };
    if (p < 0.5) return { x: 96, y: (p - 0.25) * 4 * 92 };
    if (p < 0.75) return { x: 96 - (p - 0.5) * 4 * 92, y: 96 };
    return { x: 0, y: 96 - (p - 0.75) * 4 * 92 };
  }

  const pa = pos(a);
  const pb = pos(b);

  return (
    <svg
      viewBox="-2 -2 100 100"
      preserveAspectRatio="none"
      className="absolute inset-0 w-full h-full pointer-events-none"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* 兔子（追） */}
      <g transform={`translate(${pa.x - 3} ${pa.y - 3})`}>
        <rect x="0" y="2" width="6" height="3" fill="rgb(var(--primary))" />
        <rect x="1" y="0" width="1" height="2" fill="rgb(var(--primary))" />
        <rect x="3" y="0" width="1" height="2" fill="rgb(var(--primary))" />
        <rect x="2" y="3" width="1" height="1" fill="rgb(var(--bg))" />
        <rect x="4" y="3" width="1" height="1" fill="rgb(var(--bg))" />
      </g>
      {/* 狐狸（被追） */}
      <g transform={`translate(${pb.x - 3} ${pb.y - 3})`}>
        <rect x="0" y="2" width="6" height="3" fill="rgb(var(--accent))" />
        <rect x="0" y="0" width="2" height="2" fill="rgb(var(--accent))" />
        <rect x="4" y="0" width="2" height="2" fill="rgb(var(--accent))" />
        <rect x="2" y="3" width="1" height="1" fill="rgb(var(--bg))" />
        <rect x="4" y="3" width="1" height="1" fill="rgb(var(--bg))" />
        <rect x="6" y="2" width="1" height="2" fill="rgb(var(--accent))" />
      </g>
    </svg>
  );
}
