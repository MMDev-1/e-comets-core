// Unified Footer Component for All Themes
import { Link } from 'react-router-dom';
import { ThemeId } from '@/themes/types';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { 
  Facebook, Instagram, Twitter, Youtube, Mail, MapPin, Phone 
} from 'lucide-react';

interface ThemedFooterProps {
  storeName: string;
  storeSlug: string;
  themeId: ThemeId;
}

export function ThemedFooter({ storeName, storeSlug, themeId }: ThemedFooterProps) {
  const currentYear = new Date().getFullYear();
  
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
      { name: 'Press', href: '/press' },
    ],
  };

  return (
    <footer className="bg-foreground text-background">
      {/* Main Footer */}
      <div className="container mx-auto px-4 py-12 lg:py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
          {/* Brand Column */}
          <div className="col-span-2 md:col-span-4 lg:col-span-1 mb-8 lg:mb-0">
            <Link to={`/store/${storeSlug}`} className="inline-block mb-4">
              <span className="text-2xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
                {storeName}
              </span>
            </Link>
            <p className="text-background/70 text-sm mb-6 max-w-xs">
              Discover quality products crafted with care. Shop our curated collection today.
            </p>
            <div className="flex gap-4">
              <a href="#" className="text-background/70 hover:text-background transition-colors">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="text-background/70 hover:text-background transition-colors">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="#" className="text-background/70 hover:text-background transition-colors">
                <Twitter className="h-5 w-5" />
              </a>
              <a href="#" className="text-background/70 hover:text-background transition-colors">
                <Youtube className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Shop Links */}
          <div>
            <h3 className="font-semibold mb-4 text-sm uppercase tracking-wider">Shop</h3>
            <ul className="space-y-3">
              {footerLinks.shop.map((link) => (
                <li key={link.name}>
                  <Link 
                    to={`/store/${storeSlug}${link.href}`}
                    className="text-background/70 hover:text-background text-sm transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Help Links */}
          <div>
            <h3 className="font-semibold mb-4 text-sm uppercase tracking-wider">Help</h3>
            <ul className="space-y-3">
              {footerLinks.help.map((link) => (
                <li key={link.name}>
                  <Link 
                    to={`/store/${storeSlug}${link.href}`}
                    className="text-background/70 hover:text-background text-sm transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* About Links */}
          <div>
            <h3 className="font-semibold mb-4 text-sm uppercase tracking-wider">About</h3>
            <ul className="space-y-3">
              {footerLinks.about.map((link) => (
                <li key={link.name}>
                  <Link 
                    to={`/store/${storeSlug}${link.href}`}
                    className="text-background/70 hover:text-background text-sm transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div className="col-span-2 md:col-span-2 lg:col-span-1">
            <h3 className="font-semibold mb-4 text-sm uppercase tracking-wider">Newsletter</h3>
            <p className="text-background/70 text-sm mb-4">
              Get 10% off your first order when you sign up.
            </p>
            <form className="flex gap-2">
              <Input 
                type="email" 
                placeholder="Email address" 
                className="flex-1 bg-background/10 border-background/20 text-background placeholder:text-background/50"
              />
              <Button variant="secondary" size="icon">
                <Mail className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </div>
      </div>

      <Separator className="bg-background/10" />

      {/* Bottom Footer */}
      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-background/50 text-sm">
            © {currentYear} {storeName}. All rights reserved.
          </p>
          <div className="flex gap-6">
            <Link to={`/store/${storeSlug}/privacy`} className="text-background/50 hover:text-background text-sm transition-colors">
              Privacy Policy
            </Link>
            <Link to={`/store/${storeSlug}/terms`} className="text-background/50 hover:text-background text-sm transition-colors">
              Terms of Service
            </Link>
            <a
              href="/docs/ecomets-documentation.html"
              className="text-background/50 hover:text-background text-sm transition-colors"
            >
              Documentation
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
