interface Props {
  current: number;
  duration: number;
  onSeek?: (t: number) => void;
}

function fmt(s: number): string {
  if (!isFinite(s) || s < 0) s = 0;
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${m}:${String(r).padStart(2, '0')}`;
}

export function AudioProgress({ current, duration, onSeek }: Props) {
  const pct = duration > 0 ? Math.min(100, (current / duration) * 100) : 0;
  return (
    <div className="font-bitmap text-base">
      <div className="flex items-center gap-3">
        <span className="tabular-nums text-muted min-w-[3.2ch]">
          {fmt(current)}
        </span>
        <button
          type="button"
          aria-label="跳转进度条"
          onClick={(e) => {
            if (!onSeek || duration === 0) return;
            const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
            const x = e.clientX - rect.left;
            onSeek((x / rect.width) * duration);
          }}
          className="relative flex-1 h-3 border-2 border-ink bg-bg cursor-pointer"
          style={{ imageRendering: 'pixelated' }}
        >
          <span
            className="absolute inset-y-0 left-0 bg-primary"
            style={{
              width: `${pct}%`,
              transition: 'width 0.2s steps(8)',
              backgroundImage:
                'repeating-linear-gradient(90deg, rgb(var(--bg) / 0.25) 0 2px, transparent 2px 6px)',
            }}
            aria-hidden="true"
          />
          <span
            className="absolute top-1/2 h-3 w-2 bg-ink border-2 border-ink"
            style={{
              left: `calc(${pct}% - 4px)`,
              transform: 'translateY(-50%)',
              transition: 'left 0.2s steps(8)',
            }}
            aria-hidden="true"
          />
        </button>
        <span className="tabular-nums text-muted min-w-[3.2ch] text-right">
          {fmt(duration)}
        </span>
      </div>
    </div>
  );
}
