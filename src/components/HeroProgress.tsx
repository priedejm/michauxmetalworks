import React, { useEffect, useState } from 'react';

// Clip boundaries (seconds) inside public/assets/hero/hero-*.mp4
const BOUNDS = [0, 2.75, 7.35, 14.85, 18.6];

const HeroProgress: React.FC = () => {
  const [t, setT] = useState(0);

  useEffect(() => {
    const v = document.getElementById('hero-video') as HTMLVideoElement | null;
    if (!v) return;
    const onTime = () => setT(v.currentTime);
    v.addEventListener('timeupdate', onTime);
    return () => v.removeEventListener('timeupdate', onTime);
  }, []);

  return (
    <div className="flex items-center gap-2" aria-hidden="true">
      {BOUNDS.slice(0, -1).map((start, i) => {
        const end = BOUNDS[i + 1];
        const pct = Math.min(1, Math.max(0, (t - start) / (end - start)));
        return (
          <div
            key={start}
            className="h-[3px] bg-white/30 rounded-full overflow-hidden"
            style={{ width: `${(end - start) * 5}px` }}
          >
            <div
              className="h-full bg-[#f5f5dc] ease-linear"
              style={{ width: `${pct * 100}%`, transition: pct === 0 ? 'none' : 'width 0.3s linear' }}
            />
          </div>
        );
      })}
    </div>
  );
};

export default HeroProgress;
