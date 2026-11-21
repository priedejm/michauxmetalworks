import React from 'react';

const SRC_BASE = '/assets/lowcountry3';
const WEBP_SRCSET = `${SRC_BASE}-480.webp 480w, ${SRC_BASE}-960.webp 960w, ${SRC_BASE}-1440.webp 1440w, ${SRC_BASE}-1920.webp 1920w`;
const AVIF_SRCSET = `${SRC_BASE}-480.avif 480w, ${SRC_BASE}-960.avif 960w, ${SRC_BASE}-1440.avif 1440w, ${SRC_BASE}-1920.avif 1920w`;

const HeroBackground: React.FC<{ overlay?: boolean }> = ({ overlay = true }) => (
  <div className="fixed top-0 left-0 w-full h-full z-[-1] overflow-hidden bg-[#2a2a2a]">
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
    {overlay && (
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(to bottom, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.15) 30%, rgba(0,0,0,0.05) 60%, rgba(0,0,0,0.3) 100%)',
        }}
      />
    )}
  </div>
);

export default HeroBackground;
