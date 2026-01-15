import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Star, Quote } from 'lucide-react';
import { ThemeConfig } from '@/lib/themes';

interface Testimonial {
  name: string;
  rating: number;
  text: string;
  verified: boolean;
}

export interface TestimonialsSectionProps {
  theme: ThemeConfig;
  title?: string;
}

export function TestimonialsSection({ theme, title }: TestimonialsSectionProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Theme-specific testimonials
  const getTestimonials = (): Testimonial[] => {
    const base = [
      {
        name: 'Sarah M.',
        rating: 5,
        text: 'Absolutely love the quality and attention to detail. Will definitely be ordering again!',
        verified: true,
      },
      {
        name: 'James K.',
        rating: 5,
        text: 'Fast shipping and the product exceeded my expectations. Highly recommend.',
        verified: true,
      },
      {
        name: 'Emily R.',
        rating: 5,
        text: 'The customer service was exceptional. They went above and beyond to help me.',
        verified: true,
      },
      {
        name: 'Michael T.',
        rating: 5,
        text: 'Best purchase I\'ve made this year. The quality is outstanding.',
        verified: true,
      },
    ];
    return base;
  };

  const testimonials = getTestimonials();

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 350;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  return (
    <section className="py-16 md:py-24 bg-background">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground mb-2">
              Customer Reviews
            </p>
            <h2 
              className="text-2xl md:text-3xl lg:text-4xl font-light tracking-wide"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {title || 'What Our Customers Say'}
            </h2>
          </div>
          
          <div className="hidden md:flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => scroll('left')}
              className="h-10 w-10 rounded-full border-border hover:border-foreground transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => scroll('right')}
              className="h-10 w-10 rounded-full border-border hover:border-foreground transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Testimonials Carousel */}
        <div className="relative -mx-4 px-4">
          <div
            ref={scrollRef}
            className="flex gap-6 overflow-x-auto scrollbar-hide scroll-smooth pb-4"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {testimonials.map((testimonial, index) => (
              <div
                key={index}
                className="flex-shrink-0 w-80 md:w-96 p-6 md:p-8 bg-secondary"
              >
                {/* Rating */}
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${i < testimonial.rating ? 'fill-foreground text-foreground' : 'text-muted-foreground'}`}
                    />
                  ))}
                </div>

                {/* Quote */}
                <p className="text-sm leading-relaxed text-foreground mb-6">
                  "{testimonial.text}"
                </p>

                {/* Author */}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-foreground">{testimonial.name}</p>
                    {testimonial.verified && (
                      <p className="text-xs text-muted-foreground">Verified Buyer</p>
                    )}
                  </div>
                  <Quote className="h-6 w-6 text-muted-foreground/30" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Trust Indicators */}
        <div className="mt-12 pt-8 border-t border-border">
          <div className="flex flex-col md:flex-row items-center justify-center gap-6 md:gap-12 text-center">
            <div>
              <p className="text-2xl md:text-3xl font-light" style={{ fontFamily: 'var(--font-display)' }}>4.9</p>
              <p className="text-xs uppercase tracking-wider text-muted-foreground">Average Rating</p>
            </div>
            <div className="hidden md:block w-px h-12 bg-border" />
            <div>
              <p className="text-2xl md:text-3xl font-light" style={{ fontFamily: 'var(--font-display)' }}>2,500+</p>
              <p className="text-xs uppercase tracking-wider text-muted-foreground">Happy Customers</p>
            </div>
            <div className="hidden md:block w-px h-12 bg-border" />
            <div>
              <p className="text-2xl md:text-3xl font-light" style={{ fontFamily: 'var(--font-display)' }}>98%</p>
              <p className="text-xs uppercase tracking-wider text-muted-foreground">Would Recommend</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
