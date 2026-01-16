// V2 Testimonials - Customer reviews carousel
import React from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Star, Quote } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import useEmblaCarousel from 'embla-carousel-react';

export interface Testimonial {
  id: string;
  name: string;
  avatar?: string;
  title?: string;
  location?: string;
  rating: number;
  content: string;
  date?: string;
  productName?: string;
  productImage?: string;
}

export interface V2TestimonialsProps {
  title?: string;
  subtitle?: string;
  testimonials: Testimonial[];
  layout?: 'carousel' | 'grid' | 'featured';
  columns?: 1 | 2 | 3;
  showRating?: boolean;
  showAvatar?: boolean;
  showProduct?: boolean;
  autoplay?: boolean;
  className?: string;
}

export function V2Testimonials({
  title,
  subtitle,
  testimonials,
  layout = 'carousel',
  columns = 3,
  showRating = true,
  showAvatar = true,
  showProduct = false,
  autoplay = false,
  className,
}: V2TestimonialsProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: 'start' });
  const [canScrollPrev, setCanScrollPrev] = React.useState(false);
  const [canScrollNext, setCanScrollNext] = React.useState(true);

  React.useEffect(() => {
    if (!emblaApi) return;

    const onSelect = () => {
      setCanScrollPrev(emblaApi.canScrollPrev());
      setCanScrollNext(emblaApi.canScrollNext());
    };

    emblaApi.on('select', onSelect);
    onSelect();

    return () => {
      emblaApi.off('select', onSelect);
    };
  }, [emblaApi]);

  React.useEffect(() => {
    if (!emblaApi || !autoplay) return;
    const interval = setInterval(() => emblaApi.scrollNext(), 5000);
    return () => clearInterval(interval);
  }, [emblaApi, autoplay]);

  const columnClasses = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
  };

  const renderTestimonial = (testimonial: Testimonial, index: number) => (
    <motion.div
      key={testimonial.id}
      className="h-full bg-card border border-border rounded-lg p-6 flex flex-col"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
    >
      {/* Quote Icon */}
      <Quote className="h-8 w-8 text-primary/20 mb-4" />

      {/* Rating */}
      {showRating && (
        <div className="flex items-center gap-1 mb-4">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              className={cn(
                'h-4 w-4',
                star <= testimonial.rating
                  ? 'fill-amber-400 text-amber-400'
                  : 'text-muted-foreground'
              )}
            />
          ))}
        </div>
      )}

      {/* Content */}
      <p className="text-foreground flex-1 mb-4 leading-relaxed">
        "{testimonial.content}"
      </p>

      {/* Product */}
      {showProduct && testimonial.productName && (
        <div className="flex items-center gap-3 mb-4 p-3 bg-muted rounded-lg">
          {testimonial.productImage && (
            <img
              src={testimonial.productImage}
              alt={testimonial.productName}
              className="w-12 h-12 rounded object-cover"
            />
          )}
          <span className="text-sm text-muted-foreground">
            Review for: <span className="text-foreground">{testimonial.productName}</span>
          </span>
        </div>
      )}

      {/* Author */}
      <div className="flex items-center gap-3 mt-auto pt-4 border-t border-border">
        {showAvatar && (
          <Avatar className="h-10 w-10">
            <AvatarImage src={testimonial.avatar} alt={testimonial.name} />
            <AvatarFallback>
              {testimonial.name.split(' ').map((n) => n[0]).join('')}
            </AvatarFallback>
          </Avatar>
        )}
        <div>
          <p className="font-medium text-foreground">{testimonial.name}</p>
          <p className="text-sm text-muted-foreground">
            {testimonial.title || testimonial.location}
          </p>
        </div>
        {testimonial.date && (
          <span className="ml-auto text-xs text-muted-foreground">
            {testimonial.date}
          </span>
        )}
      </div>
    </motion.div>
  );

  const renderFeatured = () => {
    const featured = testimonials[0];
    const rest = testimonials.slice(1, 3);

    return (
      <div className="grid md:grid-cols-2 gap-6">
        <motion.div
          className="bg-primary text-primary-foreground rounded-lg p-8 flex flex-col"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <Quote className="h-12 w-12 text-primary-foreground/30 mb-6" />
          <p className="text-xl md:text-2xl leading-relaxed mb-6 flex-1">
            "{featured.content}"
          </p>
          <div className="flex items-center gap-3">
            {showAvatar && (
              <Avatar className="h-12 w-12 border-2 border-primary-foreground/30">
                <AvatarImage src={featured.avatar} alt={featured.name} />
                <AvatarFallback className="bg-primary-foreground/20 text-primary-foreground">
                  {featured.name.split(' ').map((n) => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
            )}
            <div>
              <p className="font-semibold">{featured.name}</p>
              <p className="text-sm text-primary-foreground/70">
                {featured.title || featured.location}
              </p>
            </div>
          </div>
        </motion.div>
        <div className="flex flex-col gap-6">
          {rest.map((t, i) => renderTestimonial(t, i))}
        </div>
      </div>
    );
  };

  return (
    <section className={cn('py-12 md:py-16', className)}>
      <div className="container px-4">
        {/* Header */}
        {(title || subtitle) && (
          <div className="text-center mb-10">
            {title && (
              <motion.h2
                className="text-2xl md:text-3xl lg:text-4xl font-bold text-foreground"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                {title}
              </motion.h2>
            )}
            {subtitle && (
              <motion.p
                className="text-muted-foreground mt-2 max-w-2xl mx-auto"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
              >
                {subtitle}
              </motion.p>
            )}
          </div>
        )}

        {/* Featured Layout */}
        {layout === 'featured' && renderFeatured()}

        {/* Grid Layout */}
        {layout === 'grid' && (
          <div className={cn('grid gap-6', columnClasses[columns])}>
            {testimonials.map((t, i) => renderTestimonial(t, i))}
          </div>
        )}

        {/* Carousel Layout */}
        {layout === 'carousel' && (
          <div className="relative">
            <div className="overflow-hidden" ref={emblaRef}>
              <div className="flex -ml-4">
                {testimonials.map((testimonial, idx) => (
                  <div
                    key={testimonial.id}
                    className="pl-4 flex-shrink-0 basis-full md:basis-1/2 lg:basis-1/3"
                  >
                    {renderTestimonial(testimonial, idx)}
                  </div>
                ))}
              </div>
            </div>

            {/* Navigation */}
            <div className="flex justify-center gap-4 mt-8">
              <Button
                size="icon"
                variant="outline"
                className="rounded-full"
                disabled={!canScrollPrev}
                onClick={() => emblaApi?.scrollPrev()}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant="outline"
                className="rounded-full"
                disabled={!canScrollNext}
                onClick={() => emblaApi?.scrollNext()}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
