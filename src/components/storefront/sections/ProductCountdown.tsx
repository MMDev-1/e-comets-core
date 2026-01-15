import { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

interface ProductCountdownProps {
  endsAt: string;
  text?: string;
}

export function ProductCountdown({ endsAt, text = 'Offer ends in' }: ProductCountdownProps) {
  const [timeLeft, setTimeLeft] = useState<{ days: number; hours: number; minutes: number; seconds: number } | null>(null);
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date().getTime();
      const endTime = new Date(endsAt).getTime();
      const difference = endTime - now;

      if (difference <= 0) {
        setExpired(true);
        setTimeLeft(null);
        return;
      }

      setTimeLeft({
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((difference % (1000 * 60)) / 1000),
      });
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(timer);
  }, [endsAt]);

  if (expired || !timeLeft) return null;

  return (
    <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
      <div className="flex items-center gap-2 text-destructive mb-2">
        <Clock className="h-4 w-4" />
        <span className="text-sm font-medium">{text}</span>
      </div>
      <div className="flex gap-3">
        {timeLeft.days > 0 && (
          <div className="text-center">
            <div className="text-2xl font-bold text-foreground">{timeLeft.days}</div>
            <div className="text-xs text-muted-foreground">Days</div>
          </div>
        )}
        <div className="text-center">
          <div className="text-2xl font-bold text-foreground">{String(timeLeft.hours).padStart(2, '0')}</div>
          <div className="text-xs text-muted-foreground">Hours</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-foreground">{String(timeLeft.minutes).padStart(2, '0')}</div>
          <div className="text-xs text-muted-foreground">Mins</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-foreground">{String(timeLeft.seconds).padStart(2, '0')}</div>
          <div className="text-xs text-muted-foreground">Secs</div>
        </div>
      </div>
    </div>
  );
}
