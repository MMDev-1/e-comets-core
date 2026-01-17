// Before/After Section (Beauty)
// Show product transformation results

import React, { useState } from 'react';
import { cn } from '@/lib/utils';

interface BeforeAfterProps {
  settings: {
    title?: string;
    subtitle?: string;
    beforeImage?: string;
    afterImage?: string;
    beforeLabel?: string;
    afterLabel?: string;
  };
  isEditing?: boolean;
  onSelect?: () => void;
}

export function BeforeAfter({ settings, isEditing, onSelect }: BeforeAfterProps) {
  const [sliderPosition, setSliderPosition] = useState(50);

  const {
    title = 'See the Difference',
    subtitle = 'Real results from real customers',
    beforeImage = 'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=600',
    afterImage = 'https://images.unsplash.com/photo-1596755389378-c31d21fd1273?w=600',
    beforeLabel = 'Before',
    afterLabel = 'After',
  } = settings;

  return (
    <section
      className={cn(
        'py-16 px-6',
        isEditing && 'cursor-pointer hover:ring-2 hover:ring-primary/50 transition-all'
      )}
      onClick={onSelect}
    >
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold mb-2">{title}</h2>
          <p className="text-muted-foreground">{subtitle}</p>
        </div>

        <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-muted">
          {/* After Image (Background) */}
          <img
            src={afterImage}
            alt={afterLabel}
            className="absolute inset-0 w-full h-full object-cover"
          />

          {/* Before Image (Clipped) */}
          <div
            className="absolute inset-0 overflow-hidden"
            style={{ width: `${sliderPosition}%` }}
          >
            <img
              src={beforeImage}
              alt={beforeLabel}
              className="absolute inset-0 w-full h-full object-cover"
              style={{ minWidth: '100%', width: `${100 / (sliderPosition / 100)}%` }}
            />
          </div>

          {/* Slider Line */}
          <div
            className="absolute top-0 bottom-0 w-1 bg-white shadow-lg cursor-ew-resize"
            style={{ left: `${sliderPosition}%`, transform: 'translateX(-50%)' }}
          >
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white shadow-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l4-4 4 4m0 6l-4 4-4-4" />
              </svg>
            </div>
          </div>

          {/* Labels */}
          <div className="absolute bottom-4 left-4 bg-black/50 text-white px-3 py-1 rounded-full text-sm">
            {beforeLabel}
          </div>
          <div className="absolute bottom-4 right-4 bg-black/50 text-white px-3 py-1 rounded-full text-sm">
            {afterLabel}
          </div>

          {/* Slider Input */}
          <input
            type="range"
            min="0"
            max="100"
            value={sliderPosition}
            onChange={(e) => setSliderPosition(Number(e.target.value))}
            className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
          />
        </div>
      </div>
    </section>
  );
}

export default BeforeAfter;
