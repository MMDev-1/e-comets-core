import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ArrowRight, Check } from 'lucide-react';
import { ThemeConfig } from '@/lib/themes';
import { toast } from 'sonner';

export interface NewsletterSectionProps {
  theme: ThemeConfig;
  storeName: string;
  title?: string;
  subtitle?: string;
  buttonText?: string;
}

export function NewsletterSection({ theme, storeName, title, subtitle, buttonText }: NewsletterSectionProps) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      toast.success('Thank you for subscribing!');
      setEmail('');
      setTimeout(() => setSubscribed(false), 3000);
    }
  };

  // Theme-specific accent text
  const getAccentText = () => {
    switch (theme.id) {
      case 'cosmetics': return 'Beauty Insider';
      case 'electronics': return 'Tech Updates';
      case 'fashion': return 'Style Notes';
      case 'food': return 'Fresh Picks';
      case 'home': return 'Design Inspiration';
      case 'health': return 'Wellness Tips';
      case 'toys': return 'Fun Updates';
      default: return 'Exclusive Updates';
    }
  };

  return (
    <section className="py-16 md:py-24 bg-secondary">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground mb-4">
            {getAccentText()}
          </p>
          <h2 
            className="text-2xl md:text-3xl lg:text-4xl font-light mb-4"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {title || 'Stay in the Loop'}
          </h2>
          <p className="text-muted-foreground text-sm mb-8 max-w-md mx-auto">
            {subtitle || 'Subscribe for exclusive offers, early access to new products, and curated content.'}
          </p>
          
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <Input 
              type="email"
              placeholder="Enter your email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-12 rounded-none text-sm border-border focus:border-foreground"
              required
            />
            <Button 
              type="submit"
              className="h-12 px-6 rounded-none text-xs uppercase tracking-[0.15em] whitespace-nowrap"
              disabled={subscribed}
            >
              {subscribed ? (
                <>
                  <Check className="mr-2 h-4 w-4" />
                  Subscribed
                </>
              ) : (
                <>
                  {buttonText || 'Subscribe'}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </form>
          
          <p className="text-xs text-muted-foreground mt-4">
            By subscribing, you agree to our Privacy Policy. Unsubscribe anytime.
          </p>
        </div>
      </div>
    </section>
  );
}
