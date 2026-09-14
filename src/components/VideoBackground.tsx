import React, { useEffect, useRef, useState } from 'react';

interface VideoBackgroundProps {
  posterUrl?: string;
  videoSrc?: string;
  overlayOpacity?: string;
}

export const VideoBackground: React.FC<VideoBackgroundProps> = ({
  posterUrl = 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=2000&q=85',
  videoSrc,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isVideoActive, setIsVideoActive] = useState<boolean>(false);

  useEffect(() => {
    if (!videoSrc || !videoRef.current) return;
    const video = videoRef.current;

    const handleCanPlay = () => {
      video.play().then(() => setIsVideoActive(true)).catch(() => {});
    };

    video.addEventListener('canplay', handleCanPlay);
    return () => {
      video.removeEventListener('canplay', handleCanPlay);
    };
  }, [videoSrc]);

  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none select-none z-0" aria-hidden="true">
      {/* 1. Real Indian Agricultural Landscape Photo with controlled color grading */}
      <div
        className="absolute inset-0 w-full h-full bg-cover bg-center bg-no-repeat animate-slow-scale"
        style={{
          backgroundImage: `url(${posterUrl})`,
          filter: 'saturate(1.18) contrast(1.08) brightness(0.98)',
        }}
        aria-hidden="true"
      />

      {/* Subtle atmospheric blur to keep people softly blurred while keeping landscape crisp */}
      <div className="absolute inset-0 backdrop-blur-[0.5px]" aria-hidden="true" />

      {/* Optional video if explicit agricultural video source is provided */}
      {videoSrc && (
        <video
          ref={videoRef}
          src={videoSrc}
          autoPlay
          muted
          loop
          playsInline
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
            isVideoActive ? 'opacity-100' : 'opacity-0'
          }`}
          aria-hidden="true"
        />
      )}

      {/* 2. Controlled Subtle Gradients (Photography remains primary hero):
          LIGHT MODE:
          - Top: rgba(255, 255, 255, 0.05)
          - Middle: transparent
          - Bottom: rgba(10, 35, 24, 0.32)
          DARK MODE:
          - Top: rgba(11, 14, 12, 0.50)
          - Middle: transparent
          - Bottom: rgba(10, 35, 24, 0.70)
      */}
      <div
        className="absolute inset-0 bg-gradient-to-b from-white/[0.05] via-transparent to-[#0A2318]/32 dark:from-[#0B0E0C]/50 dark:via-transparent dark:to-[#0A2318]/70 transition-colors duration-500"
        aria-hidden="true"
      />

      {/* Bottom seam blend connecting gracefully into the page background */}
      <div
        className="absolute bottom-0 inset-x-0 h-24 bg-gradient-to-t from-[var(--color-bg-app)] via-[var(--color-bg-app)]/40 to-transparent pointer-events-none"
        aria-hidden="true"
      />
    </div>
  );
};
