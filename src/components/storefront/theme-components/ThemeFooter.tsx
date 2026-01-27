// Unified Footer - Theme-Aware Styling

import { memo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ThemeId } from '@/themes/types';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Facebook, Instagram, Twitter, Youtube, Mail } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ThemeFooterProps {
  storeName: string;
  storeSlug: string;
  themeId: ThemeId;
  description?: string;
}

// Theme-specific footer styles
const footerStyles: Record<ThemeId, {
  containerClass: string;
  headingClass: string;
  linkClass: string;
  inputClass: string;
}> = {
  fashion: {
    containerClass: 'bg-foreground text-background',
    headingClass: 'text-sm uppercase tracking-wider font-semibold',
    linkClass: 'text-background/70 hover:text-background',
    inputClass: 'bg-background/10 border-background/20 text-background placeholder:text-background/50',
  },
  cosmetics: {
    containerClass: 'bg-foreground text-background',
    headingClass: 'text-sm font-semibold',
    linkClass: 'text-background/70 hover:text-background',
    inputClass: 'bg-background/10 border-background/20 text-background placeholder:text-background/50 rounded-full',
  },
  electronics: {
    containerClass: 'bg-card text-card-foreground border-t',
    headingClass: 'text-sm font-bold',
    linkClass: 'text-muted-foreground hover:text-foreground',
    inputClass: 'rounded',
  },
  food: {
    containerClass: 'bg-foreground text-background',
    headingClass: 'text-sm font-bold',
    linkClass: 'text-background/70 hover:text-background',
    inputClass: 'bg-background/10 border-background/20 text-background placeholder:text-background/50 rounded-lg',
  },
  health: {
    containerClass: 'bg-foreground text-background',
    headingClass: 'text-xs uppercase tracking-widest font-medium',
    linkClass: 'text-background/70 hover:text-background',
    inputClass: 'bg-background/10 border-background/20 text-background placeholder:text-background/50',
  },
  home: {
    containerClass: 'bg-foreground text-background',
    headingClass: 'text-sm font-semibold',
    linkClass: 'text-background/70 hover:text-background',
    inputClass: 'bg-background/10 border-background/20 text-background placeholder:text-background/50 rounded-lg',
  },
  toys: {
    containerClass: 'bg-primary text-primary-foreground',
    headingClass: 'text-sm font-bold',
    linkClass: 'text-primary-foreground/80 hover:text-primary-foreground',
    inputClass: 'bg-background text-foreground rounded-full',
  },
};

const footerLinks = {
  shop: [
    { name: 'New Arrivals', href: '/products?sort=newest' },
    { name: 'Best Sellers', href: '/products?sort=popular' },
    { name: 'Sale', href: '/products?sale=true' },
    { name: 'All Products', href: '/products' },
  ],
  help: [
    { name: 'Contact Us', href: '/contact' },
    { name: 'FAQs', href: '/faq' },
    { name: 'Shipping', href: '/shipping' },
    { name: 'Returns', href: '/returns' },
  ],
  about: [
    { name: 'Our Story', href: '/about' },
    { name: 'Sustainability', href: '/sustainability' },
    { name: 'Careers', href: '/careers' },
  ],
};

export const ThemeFooter = memo(function ThemeFooter({
  storeName,
  storeSlug,
  themeId,
  description = 'Discover quality products crafted with care.',
}: ThemeFooterProps) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const styles = footerStyles[themeId] || footerStyles.fashion;
  const currentYear = new Date().getFullYear();

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail('');
    }
  };

  return (
    <footer className={styles.containerClass}>
      <div className="container mx-auto px-4 py-12 lg:py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
          {/* Brand Column */}
          <div className="col-span-2 md:col-span-4 lg:col-span-1 mb-8 lg:mb-0">
            <Link to={`/store/${storeSlug}`} className="inline-block mb-4">
              <span 
                className="text-2xl font-bold"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {storeName}
              </span>
            </Link>
            <p className={cn('text-sm mb-6 max-w-xs', styles.linkClass)}>
              {description}
            </p>
            <div className="flex gap-4">
              {[Facebook, Instagram, Twitter, Youtube].map((Icon, i) => (
                <a 
                  key={i} 
                  href="#" 
                  className={cn('transition-colors', styles.linkClass)}
                >
                  <Icon className="h-5 w-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Shop Links */}
          <div>
            <h3 className={cn('mb-4', styles.headingClass)}>Shop</h3>
            <ul className="space-y-3">
              {footerLinks.shop.map((link) => (
                <li key={link.name}>
                  <Link 
                    to={`/store/${storeSlug}${link.href}`}
                    className={cn('text-sm transition-colors', styles.linkClass)}
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Help Links */}
          <div>
            <h3 className={cn('mb-4', styles.headingClass)}>Help</h3>
            <ul className="space-y-3">
              {footerLinks.help.map((link) => (
                <li key={link.name}>
                  <Link 
                    to={`/store/${storeSlug}${link.href}`}
                    className={cn('text-sm transition-colors', styles.linkClass)}
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* About Links */}
          <div>
            <h3 className={cn('mb-4', styles.headingClass)}>About</h3>
            <ul className="space-y-3">
              {footerLinks.about.map((link) => (
                <li key={link.name}>
                  <Link 
                    to={`/store/${storeSlug}${link.href}`}
                    className={cn('text-sm transition-colors', styles.linkClass)}
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div className="col-span-2 md:col-span-2 lg:col-span-1">
            <h3 className={cn('mb-4', styles.headingClass)}>Newsletter</h3>
            <p className={cn('text-sm mb-4', styles.linkClass)}>
              Get 10% off your first order.
            </p>
            {!subscribed ? (
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <Input 
                  type="email"
                  placeholder="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={cn('flex-1', styles.inputClass)}
                  required
                />
                <Button type="submit" variant="secondary" size="icon">
                  <Mail className="h-4 w-4" />
                </Button>
              </form>
            ) : (
              <p className="text-sm font-medium">Thanks for subscribing!</p>
            )}
          </div>
        </div>
      </div>

      <Separator className="opacity-20" />

      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <p className={cn('text-sm', styles.linkClass)}>
            © {currentYear} {storeName}. All rights reserved.
          </p>
          <div className="flex gap-6">
            <Link 
              to={`/store/${storeSlug}/privacy`} 
              className={cn('text-sm transition-colors', styles.linkClass)}
            >
              Privacy Policy
            </Link>
            <Link 
              to={`/store/${storeSlug}/terms`} 
              className={cn('text-sm transition-colors', styles.linkClass)}
            >
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
});
