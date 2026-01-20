// Advanced Section Types - Video Hero, Countdown, Instagram, Brand Logos, Before/After
import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { ThemeId } from '@/themes/types';
import { getDemoContent } from '@/lib/demoContent';
import { cn } from '@/lib/utils';
import { 
  Play, Pause, Volume2, VolumeX, ArrowRight, ChevronLeft, ChevronRight,
  Instagram 
} from 'lucide-react';

// Video Hero Section
interface VideoHeroProps {
  themeId: ThemeId;
  storeSlug: string;
  videoUrl?: string;
  posterUrl?: string;
  title?: string;
  subtitle?: string;
  ctaText?: string;
}

export function VideoHeroSection({ 
  themeId, 
  storeSlug,
  videoUrl = 'https://player.vimeo.com/external/434045526.sd.mp4?s=c27eecc69a27dbc4ff2b87d38afc35f1a9e7c02d&profile_id=164&oauth2_token_id=57447761',
  posterUrl,
  title,
  subtitle,
  ctaText = 'Shop Now'
}: VideoHeroProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const demoContent = getDemoContent(themeId);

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

  const handleMuteToggle = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  return (
    <section className="relative h-[85vh] min-h-[600px] overflow-hidden">
      <video
        ref={videoRef}
        autoPlay
        loop
        muted={isMuted}
        playsInline
        poster={posterUrl || demoContent.hero.image}
        className="absolute inset-0 w-full h-full object-cover"
      >
        <source src={videoUrl} type="video/mp4" />
      </video>
      
      <div className="absolute inset-0 bg-foreground/40" />
      
      <div className="relative h-full flex flex-col items-center justify-center text-center px-4">
        <h1 
          className="text-4xl md:text-6xl lg:text-8xl font-bold text-background mb-6 tracking-tight"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {title || demoContent.hero.title}
        </h1>
        <p className="text-lg md:text-xl text-background/90 mb-8 max-w-2xl">
          {subtitle || demoContent.hero.subtitle}
        </p>
        <Button asChild size="lg" className="bg-background text-foreground hover:bg-background/90 px-12">
          <Link to={`/store/${storeSlug}/products`}>
            {ctaText}
            <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
        </Button>
      </div>

      {/* Video Controls */}
      <div className="absolute bottom-6 right-6 flex items-center gap-2">
        <Button
          variant="secondary"
          size="icon"
          className="bg-background/20 hover:bg-background/30 backdrop-blur-sm"
          onClick={handlePlayPause}
        >
          {isPlaying ? <Pause className="h-4 w-4 text-background" /> : <Play className="h-4 w-4 text-background" />}
        </Button>
        <Button
          variant="secondary"
          size="icon"
          className="bg-background/20 hover:bg-background/30 backdrop-blur-sm"
          onClick={handleMuteToggle}
        >
          {isMuted ? <VolumeX className="h-4 w-4 text-background" /> : <Volume2 className="h-4 w-4 text-background" />}
        </Button>
      </div>
    </section>
  );
}

// Countdown Timer Section
interface CountdownProps {
  endDate: Date;
  title?: string;
  subtitle?: string;
  backgroundColor?: string;
}

export function CountdownSection({ 
  endDate,
  title = 'Flash Sale Ends In',
  subtitle = 'Up to 70% off selected items',
  backgroundColor
}: CountdownProps) {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date().getTime();
      const distance = endDate.getTime() - now;

      if (distance > 0) {
        setTimeLeft({
          days: Math.floor(distance / (1000 * 60 * 60 * 24)),
          hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((distance % (1000 * 60)) / 1000),
        });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [endDate]);

  const TimeBlock = ({ value, label }: { value: number; label: string }) => (
    <div className="flex flex-col items-center">
      <div className="w-16 h-16 md:w-20 md:h-20 bg-background rounded-lg flex items-center justify-center mb-2">
        <span className="text-2xl md:text-3xl font-bold text-foreground">
          {value.toString().padStart(2, '0')}
        </span>
      </div>
      <span className="text-xs uppercase tracking-wider text-background/80">{label}</span>
    </div>
  );

  return (
    <section 
      className="py-12 px-4 bg-primary text-primary-foreground"
      style={backgroundColor ? { backgroundColor } : undefined}
    >
      <div className="container mx-auto text-center">
        <h2 className="text-2xl md:text-3xl font-bold mb-2" style={{ fontFamily: 'var(--font-display)' }}>
          {title}
        </h2>
        <p className="text-primary-foreground/80 mb-8">{subtitle}</p>
        
        <div className="flex items-center justify-center gap-4 md:gap-6">
          <TimeBlock value={timeLeft.days} label="Days" />
          <span className="text-3xl text-background/50">:</span>
          <TimeBlock value={timeLeft.hours} label="Hours" />
          <span className="text-3xl text-background/50">:</span>
          <TimeBlock value={timeLeft.minutes} label="Minutes" />
          <span className="text-3xl text-background/50">:</span>
          <TimeBlock value={timeLeft.seconds} label="Seconds" />
        </div>
      </div>
    </section>
  );
}

// Instagram Feed Section
interface InstagramFeedProps {
  images?: string[];
  username?: string;
}

export function InstagramFeedSection({ 
  images = [
    'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&q=80',
    'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=400&q=80',
    'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=400&q=80',
    'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80',
    'https://images.unsplash.com/photo-1475178626620-a4d074967f8c?w=400&q=80',
    'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=400&q=80',
  ],
  username = 'yourstore'
}: InstagramFeedProps) {
  return (
    <section className="py-16 px-4">
      <div className="container mx-auto">
        <div className="flex items-center justify-center gap-2 mb-8">
          <Instagram className="h-6 w-6" />
          <h2 className="text-xl font-semibold">@{username}</h2>
        </div>
        
        <div className="grid grid-cols-3 md:grid-cols-6 gap-2 md:gap-4">
          {images.map((image, index) => (
            <a 
              key={index}
              href={`https://instagram.com/${username}`}
              target="_blank"
              rel="noopener noreferrer"
              className="aspect-square overflow-hidden group"
            >
              <img 
                src={image} 
                alt={`Instagram post ${index + 1}`}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
            </a>
          ))}
        </div>
        
        <div className="text-center mt-8">
          <Button variant="outline" asChild>
            <a href={`https://instagram.com/${username}`} target="_blank" rel="noopener noreferrer">
              <Instagram className="h-4 w-4 mr-2" />
              Follow Us on Instagram
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
}

// Brand Logos Carousel
interface BrandLogosProps {
  logos?: { name: string; url: string }[];
}

export function BrandLogosSection({ 
  logos = [
    { name: 'Brand 1', url: 'https://via.placeholder.com/150x60?text=Brand+1' },
    { name: 'Brand 2', url: 'https://via.placeholder.com/150x60?text=Brand+2' },
    { name: 'Brand 3', url: 'https://via.placeholder.com/150x60?text=Brand+3' },
    { name: 'Brand 4', url: 'https://via.placeholder.com/150x60?text=Brand+4' },
    { name: 'Brand 5', url: 'https://via.placeholder.com/150x60?text=Brand+5' },
    { name: 'Brand 6', url: 'https://via.placeholder.com/150x60?text=Brand+6' },
  ]
}: BrandLogosProps) {
  return (
    <section className="py-12 px-4 border-y bg-muted/30">
      <div className="container mx-auto">
        <p className="text-center text-sm text-muted-foreground mb-8 uppercase tracking-wider">
          Trusted by leading brands
        </p>
        <div className="flex items-center justify-center flex-wrap gap-8 md:gap-16">
          {logos.map((logo, index) => (
            <img 
              key={index}
              src={logo.url} 
              alt={logo.name}
              className="h-8 md:h-10 object-contain opacity-60 hover:opacity-100 transition-opacity grayscale hover:grayscale-0"
            />
          ))}
        </div>
      </div>
    </section>
  );
}

// Before/After Comparison Section (for Beauty theme)
interface BeforeAfterProps {
  beforeImage: string;
  afterImage: string;
  title?: string;
  description?: string;
}

export function BeforeAfterSection({ 
  beforeImage = 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&q=80',
  afterImage = 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=800&q=80',
  title = 'See the Transformation',
  description = 'Real results from real customers using our products'
}: BeforeAfterProps) {
  const [sliderPosition, setSliderPosition] = useState(50);

  return (
    <section className="py-16 px-4">
      <div className="container mx-auto max-w-4xl">
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-bold mb-3" style={{ fontFamily: 'var(--font-display)' }}>
            {title}
          </h2>
          <p className="text-muted-foreground">{description}</p>
        </div>

        <div className="relative aspect-[16/10] overflow-hidden rounded-xl">
          {/* After Image (background) */}
          <img 
            src={afterImage} 
            alt="After"
            className="absolute inset-0 w-full h-full object-cover"
          />
          
          {/* Before Image (clipped) */}
          <div 
            className="absolute inset-0 overflow-hidden"
            style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
          >
            <img 
              src={beforeImage} 
              alt="Before"
              className="absolute inset-0 w-full h-full object-cover"
            />
          </div>

          {/* Slider Line */}
          <div 
            className="absolute top-0 bottom-0 w-1 bg-background shadow-lg"
            style={{ left: `${sliderPosition}%`, transform: 'translateX(-50%)' }}
          >
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 bg-background rounded-full shadow-lg flex items-center justify-center">
              <ChevronLeft className="h-4 w-4 absolute left-1" />
              <ChevronRight className="h-4 w-4 absolute right-1" />
            </div>
          </div>

          {/* Labels */}
          <Badge className="absolute top-4 left-4 bg-background/80 text-foreground">Before</Badge>
          <Badge className="absolute top-4 right-4 bg-background/80 text-foreground">After</Badge>

          {/* Slider Control */}
          <input
            type="range"
            min="0"
            max="100"
            value={sliderPosition}
            onChange={(e) => setSliderPosition(parseInt(e.target.value))}
            className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
          />
        </div>
      </div>
    </section>
  );
}

// Marquee Banner Section
interface MarqueeBannerProps {
  text?: string;
  speed?: 'slow' | 'normal' | 'fast';
}

export function MarqueeBannerSection({ 
  text = 'FREE SHIPPING WORLDWIDE • NEW ARRIVALS EVERY WEEK • EASY RETURNS • ',
  speed = 'normal'
}: MarqueeBannerProps) {
  const speedClass = {
    slow: 'animate-[marquee_40s_linear_infinite]',
    normal: 'animate-[marquee_25s_linear_infinite]',
    fast: 'animate-[marquee_15s_linear_infinite]',
  };

  return (
    <section className="py-3 bg-primary text-primary-foreground overflow-hidden">
      <div className="relative">
        <div className={cn("whitespace-nowrap", speedClass[speed])}>
          {Array(5).fill(text).map((t, i) => (
            <span key={i} className="text-sm font-medium tracking-wider mx-4">
              {t}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

// Featured Collection Section
interface FeaturedCollectionProps {
  title: string;
  description: string;
  image: string;
  link: string;
  storeSlug: string;
  alignment?: 'left' | 'right';
}

export function FeaturedCollectionSection({ 
  title,
  description,
  image,
  link,
  storeSlug,
  alignment = 'left'
}: FeaturedCollectionProps) {
  return (
    <section className="py-16">
      <div className={cn(
        "grid md:grid-cols-2 min-h-[500px]",
        alignment === 'right' && "direction-rtl"
      )}>
        <div 
          className="bg-cover bg-center"
          style={{ backgroundImage: `url(${image})` }}
        />
        <div className="flex items-center justify-center p-8 md:p-16 bg-muted">
          <div className={cn("max-w-md", alignment === 'right' && "direction-ltr")}>
            <h2 
              className="text-3xl md:text-4xl font-bold mb-4"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {title}
            </h2>
            <p className="text-muted-foreground mb-6">{description}</p>
            <Button asChild size="lg">
              <Link to={`/store/${storeSlug}${link}`}>
                Explore Collection
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
