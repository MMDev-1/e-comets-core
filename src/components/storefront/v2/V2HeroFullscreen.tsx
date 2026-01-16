import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Play, Pause, Volume2, VolumeX, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface V2HeroFullscreenProps {
  // Content
  title: string;
  subtitle?: string;
  description?: string;
  
  // Media
  backgroundType?: 'image' | 'video';
  backgroundImage?: string;
  backgroundVideo?: string;
  backgroundOverlay?: 'none' | 'light' | 'dark' | 'gradient';
  
  // CTA
  primaryCta?: {
    text: string;
    href: string;
  };
  secondaryCta?: {
    text: string;
    href: string;
  };
  
  // Layout
  contentAlignment?: 'left' | 'center' | 'right';
  height?: 'full' | 'large' | 'medium';
  showScrollIndicator?: boolean;
  
  // Video controls
  autoPlay?: boolean;
  loop?: boolean;
  showControls?: boolean;
  
  className?: string;
}

export function V2HeroFullscreen({
  title,
  subtitle,
  description,
  backgroundType = 'image',
  backgroundImage,
  backgroundVideo,
  backgroundOverlay = 'dark',
  primaryCta,
  secondaryCta,
  contentAlignment = 'center',
  height = 'full',
  showScrollIndicator = true,
  autoPlay = true,
  loop = true,
  showControls = false,
  className,
}: V2HeroFullscreenProps) {
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [isMuted, setIsMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.play();
      } else {
        videoRef.current.pause();
      }
    }
  }, [isPlaying]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = isMuted;
    }
  }, [isMuted]);

  const heightClass = {
    full: 'min-h-screen',
    large: 'min-h-[85vh]',
    medium: 'min-h-[70vh]',
  }[height];

  const alignmentClass = {
    left: 'items-start text-left',
    center: 'items-center text-center',
    right: 'items-end text-right',
  }[contentAlignment];

  const overlayClass = {
    none: '',
    light: 'bg-white/30',
    dark: 'bg-black/50',
    gradient: 'bg-gradient-to-b from-black/60 via-black/30 to-black/60',
  }[backgroundOverlay];

  return (
    <section
      className={cn(
        'relative w-full flex items-center justify-center overflow-hidden',
        heightClass,
        className
      )}
    >
      {/* Background */}
      {backgroundType === 'video' && backgroundVideo ? (
        <video
          ref={videoRef}
          autoPlay={autoPlay}
          loop={loop}
          muted={isMuted}
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        >
          <source src={backgroundVideo} type="video/mp4" />
        </video>
      ) : (
        backgroundImage && (
          <div
            className="absolute inset-0 w-full h-full bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: `url(${backgroundImage})` }}
          />
        )
      )}

      {/* Overlay */}
      {backgroundOverlay !== 'none' && (
        <div className={cn('absolute inset-0', overlayClass)} />
      )}

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className={cn('flex flex-col gap-6 max-w-4xl', alignmentClass)}
        >
          {subtitle && (
            <motion.span
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-sm md:text-base font-medium uppercase tracking-wider text-white/80"
            >
              {subtitle}
            </motion.span>
          )}

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="text-4xl md:text-5xl lg:text-7xl font-bold text-white leading-tight"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {title}
          </motion.h1>

          {description && (
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="text-lg md:text-xl text-white/80 max-w-2xl"
            >
              {description}
            </motion.p>
          )}

          {/* CTAs */}
          {(primaryCta || secondaryCta) && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className={cn(
                'flex flex-wrap gap-4 mt-4',
                contentAlignment === 'center' && 'justify-center'
              )}
            >
              {primaryCta && (
                <Button
                  asChild
                  size="lg"
                  className="min-w-[180px] h-12 text-base"
                >
                  <Link to={primaryCta.href}>{primaryCta.text}</Link>
                </Button>
              )}
              {secondaryCta && (
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="min-w-[180px] h-12 text-base bg-white/10 border-white/30 text-white hover:bg-white/20"
                >
                  <Link to={secondaryCta.href}>{secondaryCta.text}</Link>
                </Button>
              )}
            </motion.div>
          )}
        </motion.div>
      </div>

      {/* Video Controls */}
      {backgroundType === 'video' && showControls && (
        <div className="absolute bottom-20 right-6 z-20 flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10 bg-white/10 text-white hover:bg-white/20"
            onClick={() => setIsPlaying(!isPlaying)}
          >
            {isPlaying ? (
              <Pause className="h-4 w-4" />
            ) : (
              <Play className="h-4 w-4" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10 bg-white/10 text-white hover:bg-white/20"
            onClick={() => setIsMuted(!isMuted)}
          >
            {isMuted ? (
              <VolumeX className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
          </Button>
        </div>
      )}

      {/* Scroll Indicator */}
      {showScrollIndicator && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10"
        >
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="flex flex-col items-center gap-2 text-white/60"
          >
            <span className="text-xs uppercase tracking-wider">Scroll</span>
            <ChevronDown className="h-5 w-5" />
          </motion.div>
        </motion.div>
      )}
    </section>
  );
}

export default V2HeroFullscreen;
