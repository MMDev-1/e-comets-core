// V2 Promo Banner - Full-width with countdown
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface V2PromoBannerProps {
  title: string;
  subtitle?: string;
  ctaText?: string;
  ctaLink?: string;
  secondaryCtaText?: string;
  secondaryCtaLink?: string;
  backgroundImage?: string;
  backgroundColor?: string;
  textColor?: string;
  countdownEndDate?: Date;
  dismissible?: boolean;
  onDismiss?: () => void;
  layout?: 'simple' | 'split' | 'centered';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function V2PromoBanner({
  title,
  subtitle,
  ctaText,
  ctaLink,
  secondaryCtaText,
  secondaryCtaLink,
  backgroundImage,
  backgroundColor,
  textColor,
  countdownEndDate,
  dismissible = false,
  onDismiss,
  layout = 'centered',
  size = 'md',
  className,
}: V2PromoBannerProps) {
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  } | null>(null);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    if (!countdownEndDate) return;

    const calculateTimeLeft = () => {
      const difference = countdownEndDate.getTime() - new Date().getTime();

      if (difference <= 0) {
        return null;
      }

      return {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60),
      };
    };

    setTimeLeft(calculateTimeLeft());
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, [countdownEndDate]);

  const handleDismiss = () => {
    setIsDismissed(true);
    onDismiss?.();
  };

  if (isDismissed) return null;

  const sizeClasses = {
    sm: 'py-4 md:py-6',
    md: 'py-8 md:py-12',
    lg: 'py-12 md:py-20',
  };

  const renderCountdown = () => {
    if (!timeLeft) return null;

    return (
      <div className="flex items-center justify-center gap-2 md:gap-4">
        {[
          { value: timeLeft.days, label: 'Days' },
          { value: timeLeft.hours, label: 'Hours' },
          { value: timeLeft.minutes, label: 'Mins' },
          { value: timeLeft.seconds, label: 'Secs' },
        ].map((unit, idx) => (
          <React.Fragment key={unit.label}>
            <div className="text-center">
              <div
                className={cn(
                  'text-2xl md:text-4xl font-bold leading-none',
                  'bg-white/20 rounded-lg px-3 py-2 md:px-4 md:py-3'
                )}
              >
                {String(unit.value).padStart(2, '0')}
              </div>
              <span className="text-xs md:text-sm mt-1 block opacity-80">
                {unit.label}
              </span>
            </div>
            {idx < 3 && (
              <span className="text-2xl md:text-4xl font-bold opacity-50">:</span>
            )}
          </React.Fragment>
        ))}
      </div>
    );
  };

  const renderContent = () => {
    switch (layout) {
      case 'simple':
        return (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-lg md:text-xl font-bold">{title}</h3>
              {subtitle && <p className="text-sm opacity-80">{subtitle}</p>}
            </div>
            <div className="flex items-center gap-4">
              {timeLeft && renderCountdown()}
              {ctaText && ctaLink && (
                <Button
                  variant="secondary"
                  asChild
                  className="bg-white text-primary hover:bg-white/90"
                >
                  <a href={ctaLink}>
                    {ctaText}
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </a>
                </Button>
              )}
            </div>
          </div>
        );

      case 'split':
        return (
          <div className="grid md:grid-cols-2 gap-6 md:gap-12 items-center">
            <div>
              <motion.h2
                className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                {title}
              </motion.h2>
              {subtitle && (
                <motion.p
                  className="text-lg md:text-xl opacity-90 mb-6"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.1 }}
                >
                  {subtitle}
                </motion.p>
              )}
              {(ctaText || secondaryCtaText) && (
                <motion.div
                  className="flex flex-wrap gap-4"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  {ctaText && ctaLink && (
                    <Button
                      size="lg"
                      className="bg-white text-primary hover:bg-white/90"
                      asChild
                    >
                      <a href={ctaLink}>{ctaText}</a>
                    </Button>
                  )}
                  {secondaryCtaText && secondaryCtaLink && (
                    <Button
                      size="lg"
                      variant="outline"
                      className="border-white text-white hover:bg-white/10"
                      asChild
                    >
                      <a href={secondaryCtaLink}>{secondaryCtaText}</a>
                    </Button>
                  )}
                </motion.div>
              )}
            </div>
            {timeLeft && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                {renderCountdown()}
              </motion.div>
            )}
          </div>
        );

      case 'centered':
      default:
        return (
          <div className="text-center max-w-3xl mx-auto">
            <motion.h2
              className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {title}
            </motion.h2>
            {subtitle && (
              <motion.p
                className="text-lg md:text-xl opacity-90 mb-6"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
              >
                {subtitle}
              </motion.p>
            )}
            {timeLeft && (
              <motion.div
                className="mb-6"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.15 }}
              >
                {renderCountdown()}
              </motion.div>
            )}
            {(ctaText || secondaryCtaText) && (
              <motion.div
                className="flex flex-wrap justify-center gap-4"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                {ctaText && ctaLink && (
                  <Button
                    size="lg"
                    className="bg-white text-primary hover:bg-white/90"
                    asChild
                  >
                    <a href={ctaLink}>{ctaText}</a>
                  </Button>
                )}
                {secondaryCtaText && secondaryCtaLink && (
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-white text-white hover:bg-white/10"
                    asChild
                  >
                    <a href={secondaryCtaLink}>{secondaryCtaText}</a>
                  </Button>
                )}
              </motion.div>
            )}
          </div>
        );
    }
  };

  return (
    <section
      className={cn(
        'relative overflow-hidden',
        sizeClasses[size],
        className
      )}
      style={{
        backgroundColor: backgroundColor || 'hsl(var(--primary))',
        color: textColor || 'hsl(var(--primary-foreground))',
      }}
    >
      {/* Background Image */}
      {backgroundImage && (
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${backgroundImage})` }}
        >
          <div className="absolute inset-0 bg-black/50" />
        </div>
      )}

      <div className="container px-4 relative z-10">
        {renderContent()}
      </div>

      {/* Dismiss Button */}
      {dismissible && (
        <Button
          size="icon"
          variant="ghost"
          className="absolute top-2 right-2 md:top-4 md:right-4 text-white hover:bg-white/20"
          onClick={handleDismiss}
        >
          <X className="h-4 w-4" />
        </Button>
      )}
    </section>
  );
}
