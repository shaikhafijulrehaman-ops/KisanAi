import React, { useState, useRef, useCallback } from 'react';
import { ArrowLeftRight } from 'lucide-react';

interface BeforeAfterSliderProps {
  beforeImage: string;
  afterImage: string;
  beforeLabel?: string;
  afterLabel?: string;
  altText?: string;
}

export const BeforeAfterSlider: React.FC<BeforeAfterSliderProps> = ({
  beforeImage,
  afterImage,
  beforeLabel = 'Previous Observation',
  afterLabel = 'Today Observation',
  altText = 'Comparison between previous observation and today showing reduction in foliar stress',
}) => {
  const [sliderPos, setSliderPos] = useState<number>(50); // 0 to 100%
  const containerRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef<boolean>(false);

  const handleMove = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const clampedPercent = Math.min(100, Math.max(0, (x / rect.width) * 100));
    setSliderPos(clampedPercent);
  }, []);

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length > 0) {
      handleMove(e.touches[0].clientX);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDraggingRef.current) {
      handleMove(e.clientX);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      setSliderPos((prev) => Math.max(0, prev - 5));
    } else if (e.key === 'ArrowRight') {
      setSliderPos((prev) => Math.min(100, prev + 5));
    }
  };

  return (
    <div className="space-y-2 select-none" role="region" aria-label="Before and After Visual Slider">
      {/* Slider Container */}
      <div
        ref={containerRef}
        onMouseDown={() => (isDraggingRef.current = true)}
        onMouseUp={() => (isDraggingRef.current = false)}
        onMouseLeave={() => (isDraggingRef.current = false)}
        onMouseMove={handleMouseMove}
        onTouchMove={handleTouchMove}
        className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden border border-border-medium bg-black cursor-ew-resize shadow-md"
      >
        {/* After Image (Full width background) */}
        <img
          src={afterImage}
          alt={`After: ${afterLabel}`}
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* Before Image (Clipped from 0 to sliderPos) */}
        <div
          className="absolute inset-y-0 left-0 overflow-hidden"
          style={{ width: `${sliderPos}%` }}
        >
          <img
            src={beforeImage}
            alt={`Before: ${beforeLabel}`}
            className="absolute inset-y-0 left-0 h-full object-cover"
            style={{
              width: containerRef.current
                ? `${containerRef.current.getBoundingClientRect().width}px`
                : '100%',
              maxWidth: 'none',
            }}
          />
        </div>

        {/* Vertical Divider Line */}
        <div
          className="absolute inset-y-0 w-0.5 bg-white shadow-[0_0_10px_rgba(0,0,0,0.5)] z-20 pointer-events-none"
          style={{ left: `${sliderPos}%` }}
        >
          {/* Draggable Circle Handle */}
          <div
            tabIndex={0}
            role="slider"
            aria-valuenow={Math.round(sliderPos)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Drag slider to compare previous and today image"
            onKeyDown={handleKeyDown}
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white text-surface-0 border-2 border-brand shadow-lg flex items-center justify-center pointer-events-auto focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand"
          >
            <ArrowLeftRight className="w-4 h-4 text-brand" />
          </div>
        </div>

        {/* Top Badges */}
        <div className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-md bg-black/70 backdrop-blur-sm text-[11px] font-mono text-white/90 border border-white/15">
          {beforeLabel}
        </div>
        <div className="absolute top-3 right-3 z-10 px-2.5 py-1 rounded-md bg-brand/80 backdrop-blur-sm text-[11px] font-mono text-white font-semibold border border-white/20">
          {afterLabel}
        </div>

        {/* Screen Reader Summary */}
        <div className="sr-only">{altText}</div>
      </div>

      {/* Keyboard & Usage Guide */}
      <div className="flex items-center justify-between text-[11px] font-mono text-text-muted px-1">
        <span>◀ Drag handle or use arrow keys ▶</span>
        <span>Split: {Math.round(sliderPos)}%</span>
      </div>
    </div>
  );
};
