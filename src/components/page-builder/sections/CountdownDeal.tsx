// Countdown Deal Section
// Flash sale with countdown timer

import React, { useState, useEffect } from 'react';
import { Clock, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface CountdownDealProps {
  settings: {
    title?: string;
    subtitle?: string;
    discountText?: string;
    endDate?: string;
    productIds?: string[];
    style?: 'banner' | 'card' | 'full';
  };
  isEditing?: boolean;
  onSelect?: () => void;
}

function TimeUnit({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="bg-background/10 backdrop-blur-sm rounded-lg px-4 py-2 min-w-[60px]">
        <span className="text-2xl md:text-3xl font-bold">{String(value).padStart(2, '0')}</span>
      </div>
      <span className="text-xs mt-1 opacity-80">{label}</span>
    </div>
  );
}

export function CountdownDeal({ settings, isEditing, onSelect }: CountdownDealProps) {
  const {
    title = 'Flash Sale',
    subtitle = 'Limited time offer on selected items',
    discountText = 'Up to 70% Off',
    endDate = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 hours from now
    style = 'banner',
  } = settings;

  const [timeLeft, setTimeLeft] = useState({
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = new Date(endDate).getTime() - Date.now();
      if (difference > 0) {
        setTimeLeft({
          hours: Math.floor(difference / (1000 * 60 * 60)),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        });
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, [endDate]);

  return (
    <section
      className={cn(
        'py-12 px-6',
        style === 'banner' && 'bg-gradient-to-r from-red-600 to-orange-500 text-white',
        style === 'card' && 'bg-muted/50',
        style === 'full' && 'bg-gradient-to-br from-red-600 via-red-500 to-orange-500 text-white min-h-[400px] flex items-center',
        isEditing && 'cursor-pointer hover:ring-2 hover:ring-primary/50 transition-all'
      )}
      onClick={onSelect}
    >
      <div className="max-w-7xl mx-auto w-full">
        <div className={cn(
          'flex flex-col md:flex-row items-center gap-8',
          style === 'card' && 'bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-2xl p-8 md:p-12',
          style === 'full' && 'text-center md:text-left'
        )}>
          {/* Left content */}
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-4">
              <Zap className="h-6 w-6" />
              <span className="text-sm font-medium uppercase tracking-wider">{title}</span>
            </div>
            <h2 className="text-3xl md:text-5xl font-bold mb-2">{discountText}</h2>
            <p className="text-lg opacity-90 mb-6">{subtitle}</p>
            <Button size="lg" variant="secondary" className="gap-2">
              Shop Now
              <Clock className="h-4 w-4" />
            </Button>
          </div>

          {/* Countdown */}
          <div className="flex items-center gap-3">
            <TimeUnit value={timeLeft.hours} label="Hours" />
            <span className="text-2xl font-bold">:</span>
            <TimeUnit value={timeLeft.minutes} label="Minutes" />
            <span className="text-2xl font-bold">:</span>
            <TimeUnit value={timeLeft.seconds} label="Seconds" />
          </div>
        </div>
      </div>
    </section>
  );
}

export default CountdownDeal;
