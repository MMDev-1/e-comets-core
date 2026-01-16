// V2 Video Embed - YouTube/Vimeo/custom video
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Volume2, VolumeX, Maximize } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface V2VideoEmbedProps {
  title?: string;
  subtitle?: string;
  videoUrl: string;
  posterImage?: string;
  autoplay?: boolean;
  muted?: boolean;
  loop?: boolean;
  aspectRatio?: '16:9' | '4:3' | '1:1' | '21:9';
  layout?: 'full' | 'contained' | 'split';
  splitContent?: {
    heading?: string;
    description?: string;
    cta?: { text: string; link: string };
  };
  className?: string;
}

export function V2VideoEmbed({
  title,
  subtitle,
  videoUrl,
  posterImage,
  autoplay = false,
  muted = true,
  loop = true,
  aspectRatio = '16:9',
  layout = 'contained',
  splitContent,
  className,
}: V2VideoEmbedProps) {
  const [isPlaying, setIsPlaying] = useState(autoplay);
  const [isMuted, setIsMuted] = useState(muted);
  const videoRef = React.useRef<HTMLVideoElement>(null);

  const aspectClasses = {
    '16:9': 'aspect-video',
    '4:3': 'aspect-[4/3]',
    '1:1': 'aspect-square',
    '21:9': 'aspect-[21/9]',
  };

  // Detect video type
  const getVideoType = () => {
    if (videoUrl.includes('youtube.com') || videoUrl.includes('youtu.be')) {
      return 'youtube';
    }
    if (videoUrl.includes('vimeo.com')) {
      return 'vimeo';
    }
    return 'native';
  };

  const getYouTubeId = (url: string) => {
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&?]+)/);
    return match ? match[1] : null;
  };

  const getVimeoId = (url: string) => {
    const match = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    return match ? match[1] : null;
  };

  const videoType = getVideoType();

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleFullscreen = () => {
    if (videoRef.current) {
      if (videoRef.current.requestFullscreen) {
        videoRef.current.requestFullscreen();
      }
    }
  };

  const renderVideo = () => {
    switch (videoType) {
      case 'youtube':
        const ytId = getYouTubeId(videoUrl);
        return (
          <iframe
            src={`https://www.youtube.com/embed/${ytId}?autoplay=${autoplay ? 1 : 0}&mute=${muted ? 1 : 0}&loop=${loop ? 1 : 0}&playlist=${ytId}`}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        );

      case 'vimeo':
        const vimeoId = getVimeoId(videoUrl);
        return (
          <iframe
            src={`https://player.vimeo.com/video/${vimeoId}?autoplay=${autoplay ? 1 : 0}&muted=${muted ? 1 : 0}&loop=${loop ? 1 : 0}`}
            className="w-full h-full"
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
          />
        );

      case 'native':
      default:
        return (
          <div className="relative w-full h-full group">
            <video
              ref={videoRef}
              src={videoUrl}
              poster={posterImage}
              autoPlay={autoplay}
              muted={muted}
              loop={loop}
              playsInline
              className="w-full h-full object-cover"
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
            />

            {/* Controls Overlay */}
            <div className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/20 transition-colors">
              {/* Play/Pause Button */}
              {!isPlaying && (
                <motion.button
                  className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-white/90 flex items-center justify-center text-primary shadow-lg"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handlePlayPause}
                >
                  <Play className="h-8 w-8 ml-1" />
                </motion.button>
              )}
            </div>

            {/* Bottom Controls */}
            <div className="absolute bottom-4 right-4 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button
                size="icon"
                variant="secondary"
                className="h-9 w-9 rounded-full"
                onClick={handleMute}
              >
                {isMuted ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </Button>
              <Button
                size="icon"
                variant="secondary"
                className="h-9 w-9 rounded-full"
                onClick={handleFullscreen}
              >
                <Maximize className="h-4 w-4" />
              </Button>
            </div>
          </div>
        );
    }
  };

  if (layout === 'split' && splitContent) {
    return (
      <section className={cn('py-8 md:py-16', className)}>
        <div className="container px-4">
          <div className="grid md:grid-cols-2 gap-8 md:gap-12 items-center">
            <motion.div
              className={cn('rounded-lg overflow-hidden', aspectClasses[aspectRatio])}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              {renderVideo()}
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              {splitContent.heading && (
                <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                  {splitContent.heading}
                </h2>
              )}
              {splitContent.description && (
                <p className="text-muted-foreground text-lg mb-6">
                  {splitContent.description}
                </p>
              )}
              {splitContent.cta && (
                <Button size="lg" asChild>
                  <a href={splitContent.cta.link}>{splitContent.cta.text}</a>
                </Button>
              )}
            </motion.div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className={cn(layout === 'full' ? '' : 'py-8 md:py-12', className)}>
      {(title || subtitle) && (
        <div className="container px-4 text-center mb-6 md:mb-8">
          {title && (
            <motion.h2
              className="text-2xl md:text-3xl font-bold text-foreground"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {title}
            </motion.h2>
          )}
          {subtitle && (
            <motion.p
              className="text-muted-foreground mt-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
            >
              {subtitle}
            </motion.p>
          )}
        </div>
      )}

      <div className={cn(layout === 'contained' && 'container px-4')}>
        <motion.div
          className={cn(
            'overflow-hidden',
            layout === 'contained' && 'rounded-lg',
            aspectClasses[aspectRatio]
          )}
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          {renderVideo()}
        </motion.div>
      </div>
    </section>
  );
}
