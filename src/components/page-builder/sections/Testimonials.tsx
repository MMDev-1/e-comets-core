// Testimonials Section
// Customer reviews and social proof

import React from 'react';
import { Star, Quote } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

interface TestimonialsProps {
  settings: {
    title?: string;
    subtitle?: string;
    layout?: 'grid' | 'carousel' | 'masonry';
    items?: Array<{
      name: string;
      text: string;
      rating: number;
      avatar?: string;
      role?: string;
    }>;
  };
  isEditing?: boolean;
  onSelect?: () => void;
}

// Demo testimonials
const demoTestimonials = [
  {
    name: 'Sarah M.',
    text: 'Absolutely love the quality! The attention to detail is incredible. Will definitely be ordering again.',
    rating: 5,
    role: 'Verified Buyer',
  },
  {
    name: 'James L.',
    text: 'Fast shipping and exactly as described. Customer service was also very helpful when I had questions.',
    rating: 5,
    role: 'Verified Buyer',
  },
  {
    name: 'Emily R.',
    text: 'This has become my go-to store. Great selection and the prices are very reasonable for the quality.',
    rating: 4,
    role: 'Verified Buyer',
  },
];

export function Testimonials({ settings, isEditing, onSelect }: TestimonialsProps) {
  const {
    title = 'What Our Customers Say',
    subtitle = 'Real reviews from real customers',
    layout = 'grid',
    items = demoTestimonials,
  } = settings;

  const testimonials = items.length > 0 ? items : demoTestimonials;

  return (
    <section
      className={cn(
        'py-16 px-6',
        isEditing && 'cursor-pointer hover:ring-2 hover:ring-primary/50 transition-all'
      )}
      onClick={onSelect}
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-2">{title}</h2>
          <p className="text-muted-foreground">{subtitle}</p>
        </div>

        {/* Testimonials Grid */}
        <div className={cn(
          'grid gap-6',
          layout === 'grid' && 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
          layout === 'masonry' && 'columns-1 md:columns-2 lg:columns-3 space-y-6'
        )}>
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className={cn(
                'bg-card border rounded-xl p-6',
                layout === 'masonry' && 'break-inside-avoid'
              )}
            >
              {/* Quote Icon */}
              <Quote className="h-8 w-8 text-primary/20 mb-4" />

              {/* Rating */}
              <div className="flex gap-1 mb-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={cn(
                      'h-4 w-4',
                      i < testimonial.rating
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-muted'
                    )}
                  />
                ))}
              </div>

              {/* Text */}
              <p className="text-foreground mb-6 leading-relaxed">
                "{testimonial.text}"
              </p>

              {/* Author */}
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={testimonial.avatar} />
                  <AvatarFallback className="bg-primary/10 text-primary">
                    {testimonial.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">{testimonial.name}</p>
                  {testimonial.role && (
                    <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Testimonials;
