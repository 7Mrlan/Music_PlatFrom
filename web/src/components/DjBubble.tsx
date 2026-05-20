import type { ReactNode } from 'react';
import type { Track } from '../types';

interface Props {
  text: ReactNode;
  embeddedTrack?: Track | null;
  meta?: ReactNode;
  audioRight?: ReactNode;
}

export function DjBubble({ text, embeddedTrack, meta, audioRight }: Props) {
  return (
    <div className="flex items-start gap-3">
      {/* DJ avatar — pixel mic */}
      <div
        aria-hidden="true"
        className="shrink-0 mt-1 grid place-items-center w-11 h-11 bg-ink text-bg border-2 border-ink"
        style={{ boxShadow: '3px 3px 0 0 rgb(var(--primary))' }}
      >
        <svg viewBox="0 0 16 16" width="22" height="22" shapeRendering="crispEdges">
          <rect x="6" y="2" width="4" height="7" fill="currentColor" />
          <rect x="5" y="3" width="1" height="5" fill="currentColor" />
          <rect x="10" y="3" width="1" height="5" fill="currentColor" />
          <rect x="4" y="9" width="8" height="1" fill="currentColor" />
          <rect x="7" y="11" width="2" height="3" fill="currentColor" />
          <rect x="5" y="14" width="6" height="1" fill="currentColor" />
        </svg>
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="label-pixel text-accent">CLAUDIO&nbsp;DJ</span>
          <span className="inline-block h-1.5 w-1.5 bg-ok" aria-hidden="true" />
          <span className="label-pixel text-muted">LIVE</span>
          {audioRight}
        </div>

        {/* speech bubble */}
        <div
          className="relative bg-bg border-2 border-ink p-4 md:p-5"
          style={{ boxShadow: '4px 4px 0 0 rgb(var(--ink))' }}
        >
          {/* bubble tail */}
          <span
            aria-hidden="true"
            className="absolute -left-[8px] top-4 w-2 h-2 bg-bg border-l-2 border-t-2 border-ink"
            style={{ transform: 'rotate(-45deg)' }}
          />
          <div
            className="font-bitmap text-xl leading-relaxed text-ink md:text-2xl drop-cap"
          >
            {text}
          </div>

          {embeddedTrack && (
            <div
              className="mt-4 flex items-center gap-3 border-2 border-ink bg-surface px-3 py-2"
              style={{ boxShadow: '3px 3px 0 0 rgb(var(--accent))' }}
            >
              <span
                className="grid place-items-center w-9 h-9 bg-primary text-bg shrink-0"
                aria-hidden="true"
              >
                <svg viewBox="0 0 16 16" width="14" height="14" shapeRendering="crispEdges">
                  <polygon points="4,3 4,13 13,8" fill="currentColor" />
                </svg>
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg tracking-tightest text-ink truncate leading-tight">
                  {embeddedTrack.title}
                </p>
                <p className="font-bitmap text-sm text-muted truncate">
                  {embeddedTrack.artist}
                  {embeddedTrack.reason && (
                    <span className="ml-2 text-accent normal-case">
                      // {embeddedTrack.reason}
                    </span>
                  )}
                </p>
              </div>
              <span className="label-pixel text-muted hidden sm:inline">
                NOW&nbsp;CUED
              </span>
            </div>
          )}

          {meta && (
            <p className="mt-3 label-pixel text-muted">{meta}</p>
          )}
        </div>
      </div>
    </div>
  );
}
