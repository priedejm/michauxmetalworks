import React, { useEffect, useRef, useState } from 'react';

const SRC_BASE = '/assets/lowcountry3';
const WEBP_SRCSET = `${SRC_BASE}-480.webp 480w, ${SRC_BASE}-960.webp 960w, ${SRC_BASE}-1440.webp 1440w, ${SRC_BASE}-1920.webp 1920w`;
const AVIF_SRCSET = `${SRC_BASE}-480.avif 480w, ${SRC_BASE}-960.avif 960w, ${SRC_BASE}-1440.avif 1440w, ${SRC_BASE}-1920.avif 1920w`;

const heroVideoBlockReason = (): string | null => {
  if (typeof window === 'undefined') return 'no window';
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return 'prefers-reduced-motion is on (macOS: System Settings > Accessibility > Display > Reduce motion)';
  const conn = (navigator as any).connection;
  if (conn?.saveData) return 'data saver is on';
  if (/(^|-)2g$/.test(conn?.effectiveType || '')) return 'slow connection';
  return null;
};

const HeroBackground: React.FC<{ overlay?: boolean; video?: boolean }> = ({ overlay = true, video = false }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const [videoEnabled] = useState(() => {
    if (!video) return false;
    const reason = heroVideoBlockReason();
    if (reason) console.info('[hero] video disabled:', reason);
    return !reason;
  });
  const useVideo = videoEnabled && !videoFailed;

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = true;
    v.play().catch(() => {});
  }, [videoEnabled]);

  return (
  <div className="fixed top-0 left-0 w-full h-full z-[-1] overflow-hidden bg-[#2a2a2a]">
    {!useVideo && (
    <picture>
      <source type="image/avif" srcSet={AVIF_SRCSET} sizes="100vw" />
      <source type="image/webp" srcSet={WEBP_SRCSET} sizes="100vw" />
      <img
        src={`${SRC_BASE}-1440.webp`}
        alt=""
        aria-hidden="true"
        width={1920}
        height={1280}
        decoding="async"
        fetchPriority="high"
        className="absolute inset-0 w-full h-full object-cover"
      />
    </picture>
    )}
    {useVideo && (
      <video
        id="hero-video"
        ref={videoRef}
        className="absolute inset-0 w-full h-full object-cover"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        poster="/assets/hero/hero-poster.jpg"
        aria-hidden="true"
        onError={() => {
          // <source> error events bubble here with video.error === null; only a real media error counts
          const err = videoRef.current?.error;
          if (err) { console.info('[hero] video error', err); setVideoFailed(true); }
        }}
      >
        <source src="/assets/hero/hero-720.mp4" type="video/mp4" media="(max-width: 768px)" />
        <source src="/assets/hero/hero-1080.mp4" type="video/mp4" />
      </video>
    )}
    {overlay && (
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            video
              ? 'linear-gradient(to bottom, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.25) 12%, rgba(0,0,0,0) 22%), linear-gradient(to top, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.55) 25%, rgba(0,0,0,0) 58%), rgba(0,0,0,0.08)'
              : 'linear-gradient(to bottom, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.15) 30%, rgba(0,0,0,0.05) 60%, rgba(0,0,0,0.3) 100%)',
        }}
      />
    )}
  </div>
  );
};

export default HeroBackground;
