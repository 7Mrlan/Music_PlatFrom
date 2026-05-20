import { useEffect, useState } from 'react';

type Pose = 'idle' | 'blink' | 'stretch' | 'yawn';

const POSES: Pose[] = ['idle', 'idle', 'idle', 'blink', 'idle', 'stretch', 'idle', 'yawn'];

export function PixelCat() {
  const [pose, setPose] = useState<Pose>('idle');

  useEffect(() => {
    let i = 0;
    const id = setInterval(() => {
      i = (i + 1) % POSES.length;
      setPose(POSES[i]);
    }, 1400);
    return () => clearInterval(id);
  }, []);

  // 12x12 pixel cat, scaled
  return (
    <svg
      viewBox="0 0 16 16"
      className="w-20 h-20"
      shapeRendering="crispEdges"
      aria-hidden="true"
      style={{ imageRendering: 'pixelated' }}
    >
      {/* body */}
      <rect x="3" y="6" width="10" height="6" fill="rgb(var(--accent))" />
      {/* belly */}
      <rect x="5" y="9" width="6" height="3" fill="rgb(var(--surface))" />
      {/* ears */}
      <rect x="3" y="3" width="2" height="3" fill="rgb(var(--accent))" />
      <rect x="11" y="3" width="2" height="3" fill="rgb(var(--accent))" />
      <rect x="4" y="4" width="1" height="1" fill="rgb(var(--primary))" />
      <rect x="11" y="4" width="1" height="1" fill="rgb(var(--primary))" />
      {/* tail */}
      {pose === 'stretch' ? (
        <rect x="13" y="7" width="2" height="3" fill="rgb(var(--accent))" />
      ) : (
        <rect x="13" y="9" width="2" height="2" fill="rgb(var(--accent))" />
      )}
      {/* eyes */}
      {pose === 'blink' ? (
        <>
          <rect x="6" y="8" width="1" height="1" fill="rgb(var(--ink))" />
          <rect x="9" y="8" width="1" height="1" fill="rgb(var(--ink))" />
        </>
      ) : (
        <>
          <rect x="6" y="7" width="1" height="2" fill="rgb(var(--ink))" />
          <rect x="9" y="7" width="1" height="2" fill="rgb(var(--ink))" />
        </>
      )}
      {/* mouth */}
      {pose === 'yawn' ? (
        <>
          <rect x="7" y="10" width="2" height="2" fill="rgb(var(--primary))" />
          <rect x="6" y="11" width="1" height="1" fill="rgb(var(--ink))" />
          <rect x="9" y="11" width="1" height="1" fill="rgb(var(--ink))" />
        </>
      ) : (
        <>
          <rect x="7" y="10" width="1" height="1" fill="rgb(var(--ink))" />
          <rect x="8" y="10" width="1" height="1" fill="rgb(var(--ink))" />
        </>
      )}
      {/* legs */}
      {pose === 'stretch' ? (
        <>
          <rect x="3" y="12" width="3" height="1" fill="rgb(var(--accent))" />
          <rect x="10" y="12" width="3" height="1" fill="rgb(var(--accent))" />
        </>
      ) : (
        <>
          <rect x="4" y="12" width="2" height="1" fill="rgb(var(--accent))" />
          <rect x="10" y="12" width="2" height="1" fill="rgb(var(--accent))" />
        </>
      )}
    </svg>
  );
}
