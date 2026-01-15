import { ThemeConfig } from '@/lib/themes';
import { motion } from 'framer-motion';

interface PortoMarqueeBannerProps {
  theme: ThemeConfig;
  text?: string;
  speed?: number;
}

export function PortoMarqueeBanner({
  theme,
  text = 'Since 1995 • High Quality Certified • Free Shipping Over $100 • 30-Day Returns',
  speed = 30
}: PortoMarqueeBannerProps) {
  // Create multiple copies for seamless loop
  const items = Array(8).fill(text);

  return (
    <div className="bg-muted/50 border-y border-border overflow-hidden py-3">
      <motion.div 
        className="flex whitespace-nowrap"
        animate={{ x: ['0%', '-50%'] }}
        transition={{
          duration: speed,
          repeat: Infinity,
          ease: 'linear'
        }}
      >
        {items.map((item, index) => (
          <span 
            key={index} 
            className="text-xs md:text-sm font-medium text-muted-foreground uppercase tracking-widest mx-8"
          >
            {item}
          </span>
        ))}
      </motion.div>
    </div>
  );
}
