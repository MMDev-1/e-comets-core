// Fashion Hero - Fullscreen Zara-style
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';

interface FashionHeroProps {
  storeSlug: string;
  title?: string;
  subtitle?: string;
  imageUrl?: string;
}

export function FashionHero({ storeSlug, title, subtitle, imageUrl }: FashionHeroProps) {
  return (
    <section className="relative h-[80vh] min-h-[600px] bg-muted overflow-hidden">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center"
        style={{ 
          backgroundImage: imageUrl 
            ? `url(${imageUrl})` 
            : 'linear-gradient(135deg, hsl(var(--muted)) 0%, hsl(var(--muted-foreground)/0.1) 100%)'
        }}
      />
      
      {/* Overlay */}
      <div className="absolute inset-0 bg-foreground/20" />

      {/* Content */}
      <div className="relative h-full flex flex-col items-center justify-center text-center px-4">
        <h1 className="display-text text-4xl md:text-6xl lg:text-7xl font-bold text-background mb-4 tracking-tight">
          {title || 'New Season'}
        </h1>
        <p className="text-lg md:text-xl text-background/90 mb-8 max-w-lg">
          {subtitle || 'Discover the latest trends in fashion'}
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <Button
            asChild
            size="lg"
            className="bg-background text-foreground hover:bg-background/90 px-8 rounded-none"
          >
            <Link to={`/store/${storeSlug}/products`}>
              Shop Women
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="border-background text-background hover:bg-background/10 px-8 rounded-none"
          >
            <Link to={`/store/${storeSlug}/products`}>
              Shop Men
            </Link>
          </Button>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
        <div className="w-6 h-10 border-2 border-background/50 rounded-full flex items-start justify-center pt-2">
          <div className="w-1 h-2 bg-background/50 rounded-full" />
        </div>
      </div>
    </section>
  );
}
