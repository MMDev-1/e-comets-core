// V2 Marquee Bar - Infinite scrolling announcement bar like Athletique
import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface V2MarqueeBarProps {
  messages: string[];
  separator?: string;
  speed?: number;
  backgroundColor?: string;
  textColor?: string;
  className?: string;
}

export function V2MarqueeBar({
  messages,
  separator = '•',
  speed = 30,
  backgroundColor,
  textColor,
  className,
}: V2MarqueeBarProps) {
  // Create a long string with separators
  const marqueeContent = messages.join(` ${separator} `) + ` ${separator} `;
  // Duplicate for seamless loop
  const duplicatedContent = marqueeContent.repeat(4);

  return (
    <div
      className={cn(
        'w-full overflow-hidden py-2.5 bg-foreground text-background',
        className
      )}
      style={{
        backgroundColor: backgroundColor || undefined,
        color: textColor || undefined,
      }}
    >
      <motion.div
        className="flex whitespace-nowrap"
        animate={{
          x: [0, `-${50}%`],
        }}
        transition={{
          x: {
            repeat: Infinity,
            repeatType: 'loop',
            duration: speed,
            ease: 'linear',
          },
        }}
      >
        <span className="inline-block text-xs font-medium tracking-[0.15em] uppercase">
          {duplicatedContent}
        </span>
        <span className="inline-block text-xs font-medium tracking-[0.15em] uppercase">
          {duplicatedContent}
        </span>
      </motion.div>
    </div>
  );
}

export default V2MarqueeBar;
