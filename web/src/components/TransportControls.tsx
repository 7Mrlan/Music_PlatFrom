interface Props {
  playing: boolean;
  onTogglePlay: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  disabled?: boolean;
}

export function TransportControls({
  playing,
  onTogglePlay,
  onPrev,
  onNext,
  disabled,
}: Props) {
  return (
    <div className="flex items-center justify-center gap-3" role="group" aria-label="播放控制">
      <button
        type="button"
        onClick={onPrev}
        disabled={disabled || !onPrev}
        aria-label="上一首"
        className="pixel-btn !min-h-0 !p-2 !w-12 !h-12 justify-center"
      >
        <svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true" shapeRendering="crispEdges">
          <rect x="2" y="3" width="2" height="10" fill="currentColor" />
          <polygon points="14,3 14,13 5,8" fill="currentColor" />
        </svg>
      </button>
      <button
        type="button"
        onClick={onTogglePlay}
        disabled={disabled}
        aria-label={playing ? '暂停' : '播放'}
        className="pixel-btn pixel-btn-primary !min-h-0 !w-16 !h-16 justify-center"
      >
        {playing ? (
          <svg viewBox="0 0 16 16" width="22" height="22" aria-hidden="true" shapeRendering="crispEdges">
            <rect x="3" y="3" width="3" height="10" fill="currentColor" />
            <rect x="10" y="3" width="3" height="10" fill="currentColor" />
          </svg>
        ) : (
          <svg viewBox="0 0 16 16" width="22" height="22" aria-hidden="true" shapeRendering="crispEdges">
            <polygon points="3,2 3,14 14,8" fill="currentColor" />
          </svg>
        )}
      </button>
      <button
        type="button"
        onClick={onNext}
        disabled={disabled || !onNext}
        aria-label="下一首"
        className="pixel-btn !min-h-0 !p-2 !w-12 !h-12 justify-center"
      >
        <svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true" shapeRendering="crispEdges">
          <polygon points="2,3 2,13 11,8" fill="currentColor" />
          <rect x="12" y="3" width="2" height="10" fill="currentColor" />
        </svg>
      </button>
    </div>
  );
}
