// Newsletter Section
// Email signup with incentive

import React, { useState } from 'react';
import { Mail, ArrowRight, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface NewsletterProps {
  settings: {
    headline?: string;
    subtitle?: string;
    buttonText?: string;
    backgroundColor?: string;
    style?: 'simple' | 'boxed' | 'split';
  };
  isEditing?: boolean;
  onSelect?: () => void;
}

export function Newsletter({ settings, isEditing, onSelect }: NewsletterProps) {
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const {
    headline = 'Stay in the Loop',
    subtitle = 'Subscribe for exclusive offers, new arrivals, and 10% off your first order',
    buttonText = 'Subscribe',
    style = 'boxed',
  } = settings;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setIsSubmitted(true);
    }
  };

  return (
    <section
      className={cn(
        'py-16 px-6',
        style === 'boxed' && 'bg-primary/5',
        isEditing && 'cursor-pointer hover:ring-2 hover:ring-primary/50 transition-all'
      )}
      onClick={onSelect}
    >
      <div className="max-w-7xl mx-auto">
        <div className={cn(
          'flex flex-col items-center text-center',
          style === 'boxed' && 'bg-card border rounded-2xl p-8 md:p-12',
          style === 'split' && 'md:flex-row md:text-left md:justify-between md:items-center gap-8'
        )}>
          {/* Content */}
          <div className={cn(style === 'split' ? 'md:max-w-md' : 'max-w-xl mb-6')}>
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mb-4">
              <Mail className="h-6 w-6 text-primary" />
            </div>
            <h2 className="text-2xl md:text-3xl font-bold mb-2">{headline}</h2>
            <p className="text-muted-foreground">{subtitle}</p>
          </div>

          {/* Form */}
          {!isSubmitted ? (
            <form 
              onSubmit={handleSubmit}
              className={cn(
                'flex flex-col sm:flex-row gap-3 w-full',
                style !== 'split' && 'max-w-md'
              )}
            >
              <Input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1"
                required
              />
              <Button type="submit" className="gap-2">
                {buttonText}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
          ) : (
            <div className="flex items-center gap-2 text-primary">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                <Check className="h-4 w-4" />
              </div>
              <span className="font-medium">Thanks for subscribing!</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default Newsletter;
