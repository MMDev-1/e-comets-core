import { useState, useEffect } from 'react';
import { ThemeConfig } from '@/lib/themes';
import { Button } from '@/components/ui/button';

interface CountdownTimerProps {
  theme: ThemeConfig;
  title?: string;
  subtitle?: string;
  endDate?: string;
  ctaText?: string;
  ctaUrl?: string;
  backgroundColor?: string;
  textColor?: string;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function calculateTimeLeft(endDate: string): TimeLeft | null {
  if (!endDate) return null;
  
  const parsedDate = new Date(endDate);
  if (isNaN(parsedDate.getTime())) return null;
  
  const difference = parsedDate.getTime() - new Date().getTime();
  
  if (difference <= 0) return null;

  return {
    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((difference / 1000 / 60) % 60),
    seconds: Math.floor((difference / 1000) % 60),
  };
}

export function CountdownTimer({
  theme,
  title = 'Limited Time Offer',
  subtitle = 'Hurry up! Sale ends soon',
  endDate,
  ctaText = 'Shop Now',
  ctaUrl = '/products',
  backgroundColor = '#000000',
  textColor = '#ffffff',
}: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);
  const [isExpired, setIsExpired] = useState(false);

  useEffect(() => {
    if (!endDate) return;

    const updateCountdown = () => {
      const remaining = calculateTimeLeft(endDate);
      if (remaining) {
        setTimeLeft(remaining);
        setIsExpired(false);
      } else {
        setTimeLeft(null);
        setIsExpired(true);
      }
    };

    updateCountdown();
    const timer = setInterval(updateCountdown, 1000);

    return () => clearInterval(timer);
  }, [endDate]);

  if (!endDate) {
    return (
      <section className="py-12 px-4">
        <div 
          className="max-w-4xl mx-auto rounded-2xl p-8 text-center"
          style={{ backgroundColor, color: textColor }}
        >
          <h2 className="text-2xl md:text-3xl font-bold mb-2">{title}</h2>
          <p className="opacity-80 mb-6">{subtitle}</p>
          <p className="text-sm opacity-60">Set an end date in page builder settings</p>
        </div>
      </section>
    );
  }

  if (isExpired) {
    return (
      <section className="py-12 px-4">
        <div 
          className="max-w-4xl mx-auto rounded-2xl p-8 text-center"
          style={{ backgroundColor, color: textColor }}
        >
          <h2 className="text-2xl md:text-3xl font-bold mb-2">Sale Ended</h2>
          <p className="opacity-80">Stay tuned for our next promotion!</p>
        </div>
      </section>
    );
  }

  return (
    <section className="py-12 px-4">
      <div 
        className="max-w-4xl mx-auto rounded-2xl p-8 text-center"
        style={{ backgroundColor, color: textColor }}
      >
        <h2 className="text-2xl md:text-3xl font-bold mb-2">{title}</h2>
        <p className="opacity-80 mb-6">{subtitle}</p>
        
        {timeLeft && (
          <div className="flex justify-center gap-4 md:gap-6 mb-8">
            <TimeUnit value={timeLeft.days} label="Days" textColor={textColor} />
            <TimeUnit value={timeLeft.hours} label="Hours" textColor={textColor} />
            <TimeUnit value={timeLeft.minutes} label="Minutes" textColor={textColor} />
            <TimeUnit value={timeLeft.seconds} label="Seconds" textColor={textColor} />
          </div>
        )}

        {ctaText && ctaUrl && (
          <a href={ctaUrl}>
            <Button 
              size="lg"
              className="font-semibold px-8"
              style={{ 
                backgroundColor: textColor, 
                color: backgroundColor,
              }}
            >
              {ctaText}
            </Button>
          </a>
        )}
      </div>
    </section>
  );
}

function TimeUnit({ value, label, textColor }: { value: number; label: string; textColor: string }) {
  return (
    <div className="flex flex-col items-center">
      <div 
        className="w-16 h-16 md:w-20 md:h-20 rounded-xl flex items-center justify-center text-2xl md:text-3xl font-bold"
        style={{ backgroundColor: `${textColor}20` }}
      >
        {String(value).padStart(2, '0')}
      </div>
      <span className="text-xs md:text-sm mt-2 opacity-80">{label}</span>
    </div>
  );
}
