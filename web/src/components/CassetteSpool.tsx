interface Props {
  spinning: boolean;
}

export function CassetteSpool({ spinning }: Props) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={`w-8 h-8 ${spinning ? 'animate-spool-spin' : ''}`}
      style={{ imageRendering: 'pixelated' }}
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      <rect x="0" y="0" width="32" height="32" fill="rgb(var(--surface))" />
      <rect x="14" y="2" width="4" height="4" fill="rgb(var(--ink))" />
      <rect x="14" y="26" width="4" height="4" fill="rgb(var(--ink))" />
      <rect x="2" y="14" width="4" height="4" fill="rgb(var(--ink))" />
      <rect x="26" y="14" width="4" height="4" fill="rgb(var(--ink))" />
      <rect x="6" y="6" width="4" height="4" fill="rgb(var(--primary))" />
      <rect x="22" y="22" width="4" height="4" fill="rgb(var(--primary))" />
      <rect x="22" y="6" width="4" height="4" fill="rgb(var(--accent))" />
      <rect x="6" y="22" width="4" height="4" fill="rgb(var(--accent))" />
      <rect x="12" y="12" width="8" height="8" fill="rgb(var(--ink))" />
      <rect x="14" y="14" width="4" height="4" fill="rgb(var(--bg))" />
    </svg>
  );
}
