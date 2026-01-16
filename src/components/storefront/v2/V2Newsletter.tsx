// V2 Newsletter - Email capture with validation
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, ArrowRight, Check, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { z } from 'zod';

const emailSchema = z.string().email('Please enter a valid email address');

export interface V2NewsletterProps {
  title?: string;
  subtitle?: string;
  placeholder?: string;
  buttonText?: string;
  successMessage?: string;
  layout?: 'inline' | 'stacked' | 'split';
  backgroundColor?: 'transparent' | 'muted' | 'primary' | 'dark';
  showIcon?: boolean;
  features?: string[];
  image?: string;
  onSubscribe?: (email: string) => Promise<void>;
  className?: string;
}

export function V2Newsletter({
  title = 'Subscribe to our newsletter',
  subtitle = 'Get the latest updates, exclusive offers, and more delivered to your inbox.',
  placeholder = 'Enter your email',
  buttonText = 'Subscribe',
  successMessage = 'Thank you for subscribing!',
  layout = 'stacked',
  backgroundColor = 'muted',
  showIcon = true,
  features,
  image,
  onSubscribe,
  className,
}: V2NewsletterProps) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);

  const backgroundClasses = {
    transparent: '',
    muted: 'bg-muted',
    primary: 'bg-primary text-primary-foreground',
    dark: 'bg-gray-900 text-white',
  };

  const isPrimaryBg = backgroundColor === 'primary' || backgroundColor === 'dark';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const result = emailSchema.safeParse(email);
    if (!result.success) {
      setError(result.error.errors[0].message);
      return;
    }

    setStatus('loading');

    try {
      if (onSubscribe) {
        await onSubscribe(email);
      } else {
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
      setStatus('success');
      setEmail('');
    } catch (err) {
      setStatus('error');
      setError('Something went wrong. Please try again.');
    }
  };

  const renderForm = () => (
    <form
      onSubmit={handleSubmit}
      className={cn(
        'flex gap-3',
        layout === 'stacked' ? 'flex-col sm:flex-row' : ''
      )}
    >
      <div className="relative flex-1">
        {showIcon && layout !== 'inline' && (
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        )}
        <Input
          type="email"
          placeholder={placeholder}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={cn(
            'h-12',
            showIcon && layout !== 'inline' && 'pl-10',
            isPrimaryBg && 'bg-white/10 border-white/20 text-white placeholder:text-white/60',
            error && 'border-destructive'
          )}
          disabled={status === 'loading' || status === 'success'}
        />
      </div>
      <Button
        type="submit"
        size="lg"
        className={cn(
          'h-12 px-6',
          isPrimaryBg && 'bg-white text-primary hover:bg-white/90'
        )}
        disabled={status === 'loading' || status === 'success'}
      >
        {status === 'loading' ? (
          <Loader2 className="h-5 w-5 animate-spin" />
        ) : status === 'success' ? (
          <>
            <Check className="h-5 w-5 mr-2" />
            Subscribed
          </>
        ) : (
          <>
            {buttonText}
            <ArrowRight className="h-4 w-4 ml-2" />
          </>
        )}
      </Button>
    </form>
  );

  if (layout === 'split' && image) {
    return (
      <section className={cn('py-12 md:py-16', backgroundClasses[backgroundColor], className)}>
        <div className="container px-4">
          <div className="grid md:grid-cols-2 gap-8 md:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              {title && (
                <h2 className={cn(
                  'text-2xl md:text-3xl lg:text-4xl font-bold mb-4',
                  isPrimaryBg ? 'text-white' : 'text-foreground'
                )}>
                  {title}
                </h2>
              )}
              {subtitle && (
                <p className={cn(
                  'mb-6',
                  isPrimaryBg ? 'text-white/80' : 'text-muted-foreground'
                )}>
                  {subtitle}
                </p>
              )}

              {features && features.length > 0 && (
                <ul className="space-y-2 mb-6">
                  {features.map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <Check className={cn(
                        'h-5 w-5',
                        isPrimaryBg ? 'text-white' : 'text-primary'
                      )} />
                      <span className={isPrimaryBg ? 'text-white/90' : 'text-foreground'}>
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              {renderForm()}

              {error && (
                <p className="text-destructive text-sm mt-2">{error}</p>
              )}
              {status === 'success' && (
                <p className={cn(
                  'text-sm mt-2',
                  isPrimaryBg ? 'text-white' : 'text-primary'
                )}>
                  {successMessage}
                </p>
              )}
            </motion.div>
            <motion.div
              className="hidden md:block"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <img
                src={image}
                alt="Newsletter"
                className="w-full h-auto rounded-lg"
              />
            </motion.div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className={cn('py-12 md:py-16', backgroundClasses[backgroundColor], className)}>
      <div className="container px-4">
        <motion.div
          className={cn(
            'max-w-2xl mx-auto text-center',
            layout === 'inline' && 'max-w-4xl'
          )}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {showIcon && layout === 'stacked' && (
            <div className={cn(
              'w-16 h-16 rounded-full mx-auto mb-6 flex items-center justify-center',
              isPrimaryBg ? 'bg-white/10' : 'bg-primary/10'
            )}>
              <Mail className={cn(
                'h-8 w-8',
                isPrimaryBg ? 'text-white' : 'text-primary'
              )} />
            </div>
          )}

          {title && (
            <h2 className={cn(
              'text-2xl md:text-3xl font-bold mb-2',
              isPrimaryBg ? 'text-white' : 'text-foreground'
            )}>
              {title}
            </h2>
          )}

          {subtitle && (
            <p className={cn(
              'mb-6',
              isPrimaryBg ? 'text-white/80' : 'text-muted-foreground'
            )}>
              {subtitle}
            </p>
          )}

          {renderForm()}

          {error && (
            <p className="text-destructive text-sm mt-2">{error}</p>
          )}
          {status === 'success' && (
            <motion.p
              className={cn(
                'text-sm mt-2',
                isPrimaryBg ? 'text-white' : 'text-primary'
              )}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {successMessage}
            </motion.p>
          )}

          <p className={cn(
            'text-xs mt-4',
            isPrimaryBg ? 'text-white/60' : 'text-muted-foreground'
          )}>
            By subscribing, you agree to our Privacy Policy and consent to receive updates.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
