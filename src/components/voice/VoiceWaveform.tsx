import React from 'react';

interface VoiceWaveformProps {
  active: boolean;
  color?: string;
  barCount?: number;
}

export const VoiceWaveform: React.FC<VoiceWaveformProps> = ({
  active,
  color = 'bg-brand',
  barCount = 18,
}) => {
  const bars = Array.from({ length: barCount });

  return (
    <div
      className="flex items-center justify-center gap-1 h-8 px-4"
      aria-hidden="true"
      role="presentation"
    >
      {bars.map((_, i) => {
        // Staggered heights and animation delays
        const minHeight = 4;
        const maxHeight = 28;
        const randomHeight = active
          ? Math.max(minHeight, Math.sin((i / barCount) * Math.PI) * maxHeight)
          : minHeight;
        const animDuration = 0.5 + (i % 5) * 0.15;

        return (
          <span
            key={i}
            className={`w-1 rounded-full transition-all duration-200 ${color} ${
              active ? 'animate-pulse' : 'opacity-30'
            }`}
            style={{
              height: `${randomHeight}px`,
              animationDuration: `${animDuration}s`,
              animationDelay: `${(i * 0.05).toFixed(2)}s`,
            }}
          />
        );
      })}
    </div>
  );
};
