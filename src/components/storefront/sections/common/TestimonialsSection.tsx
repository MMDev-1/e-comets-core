import { ThemeId } from '@/themes/types';
import { getThemeIdentity } from '@/themes/themeIdentity';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Star, Quote } from 'lucide-react';

interface TestimonialsSectionProps {
  themeId: ThemeId;
  settings?: Record<string, unknown>;
}

export function TestimonialsSection({ 
  themeId,
  settings = {}
}: TestimonialsSectionProps) {
  const identity = getThemeIdentity(themeId);
  
  const defaultTestimonials = [
    { name: 'Sarah M.', text: 'Absolutely love the quality! Fast shipping and excellent customer service.', rating: 5 },
    { name: 'James K.', text: 'Best online shopping experience I\'ve had. Will definitely be back!', rating: 5 },
    { name: 'Emma L.', text: 'Great products, even better than expected. Highly recommend!', rating: 5 },
  ];
  
  const customTestimonials = settings.testimonials as Array<Record<string, unknown>> | undefined;
  const testimonials = customTestimonials && customTestimonials.length > 0 
    ? customTestimonials.map(t => ({
        name: (t.name as string) || 'Customer',
        text: (t.quote as string) || (t.text as string) || '',
        rating: 5,
      }))
    : defaultTestimonials;
  
  const sectionTitle = (settings.sectionTitle as string) || 'What Our Customers Say';

  return (
    <section className={cn(
      "px-4 bg-muted/50",
      identity.density === 'spacious' ? 'py-20' : 'py-16'
    )}>
      <div className="container mx-auto">
        <h2 
          className={cn(
            "text-center mb-10",
            identity.typography.titleTransform === 'uppercase' && 'uppercase',
            identity.typography.titleTracking === 'widest' && 'tracking-widest',
            identity.typography.titleWeight === 'light' ? 'font-light text-2xl' : 'font-bold text-2xl md:text-3xl'
          )}
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {sectionTitle}
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((testimonial, i) => (
            <Card key={i} className="bg-background border-border">
              <CardContent className="p-6">
                <Quote className="h-8 w-8 text-primary/20 mb-4" />
                <p className="text-muted-foreground mb-4">{testimonial.text}</p>
                <div className="flex items-center gap-1 mb-2">
                  {Array(testimonial.rating).fill(0).map((_, j) => (
                    <Star key={j} className="h-4 w-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="font-semibold">{testimonial.name}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
