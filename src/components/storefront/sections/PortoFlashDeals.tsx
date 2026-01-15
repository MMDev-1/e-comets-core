import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ThemeConfig } from '@/lib/themes';
import { motion } from 'framer-motion';

interface PortoFlashDealsProps {
  theme: ThemeConfig;
  storeSlug: string;
  title?: string;
  subtitle?: string;
  endDate?: string;
  ctaText?: string;
  backgroundColor?: string;
}

export function PortoFlashDeals({
  theme,
  storeSlug,
  title = 'Flash Deals',
  subtitle = 'Limited-time offers on top fitness gear — shop fast!',
  endDate,
  ctaText = 'Shop Now',
  backgroundColor = 'bg-foreground'
}: PortoFlashDealsProps) {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  useEffect(() => {
    const targetDate = endDate ? new Date(endDate) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    
    const updateTimer = () => {
      const now = new Date();
      const difference = targetDate.getTime() - now.getTime();
      
      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / (1000 * 60)) % 60),
          seconds: Math.floor((difference / 1000) % 60)
        });
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [endDate]);

  const timeBlocks = [
    { value: timeLeft.days, label: 'Days' },
    { value: timeLeft.hours, label: 'Hours' },
    { value: timeLeft.minutes, label: 'Minutes' },
    { value: timeLeft.seconds, label: 'Seconds' }
  ];

  return (
    <section className={`${backgroundColor} text-background py-12 md:py-16`}>
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          {/* Left - Title & Countdown */}
          <div className="flex-1 text-center md:text-left">
            <h2 
              className="text-3xl md:text-4xl font-bold mb-6"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {title}
            </h2>
            
            {/* Countdown Timer */}
            <div className="flex items-center justify-center md:justify-start gap-3 md:gap-4">
              {timeBlocks.map((block, index) => (
                <motion.div
                  key={block.label}
                  className="text-center"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <div className="bg-background/10 backdrop-blur-sm rounded-lg px-3 py-2 md:px-4 md:py-3 min-w-[60px] md:min-w-[80px]">
                    <span className="text-2xl md:text-4xl font-bold tabular-nums">
                      {String(block.value).padStart(2, '0')}
                    </span>
                  </div>
                  <p className="text-xs md:text-sm opacity-70 mt-1">{block.label}</p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Right - Subtitle & CTA */}
          <div className="flex-1 text-center md:text-right">
            <p className="text-lg md:text-xl opacity-80 mb-6">
              {subtitle}
            </p>
            <Button 
              asChild 
              size="lg"
              variant="outline"
              className="rounded-none border-background text-background hover:bg-background hover:text-foreground px-8"
            >
              <Link to={`/store/${storeSlug}/products`}>
                {ctaText}
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
