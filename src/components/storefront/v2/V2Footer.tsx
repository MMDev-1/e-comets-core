import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Facebook, 
  Instagram, 
  Twitter, 
  Youtube,
  Mail,
  Phone,
  MapPin,
  CreditCard,
  Shield,
  Truck
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';

interface FooterLink {
  label: string;
  href: string;
}

interface FooterSection {
  title: string;
  links: FooterLink[];
}

interface SocialLink {
  platform: 'facebook' | 'instagram' | 'twitter' | 'youtube';
  url: string;
}

interface V2FooterProps {
  logo?: string;
  storeName?: string;
  description?: string;
  sections?: FooterSection[];
  contactInfo?: {
    email?: string;
    phone?: string;
    address?: string;
  };
  socialLinks?: SocialLink[];
  showNewsletter?: boolean;
  showPaymentIcons?: boolean;
  showTrustBadges?: boolean;
  copyrightText?: string;
  className?: string;
}

const socialIcons = {
  facebook: Facebook,
  instagram: Instagram,
  twitter: Twitter,
  youtube: Youtube,
};

export function V2Footer({
  logo,
  storeName = 'Store',
  description,
  sections = [],
  contactInfo,
  socialLinks = [],
  showNewsletter = true,
  showPaymentIcons = true,
  showTrustBadges = true,
  copyrightText,
  className,
}: V2FooterProps) {
  const [email, setEmail] = React.useState('');
  const [subscribed, setSubscribed] = React.useState(false);

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      // Handle newsletter subscription
      setSubscribed(true);
      setEmail('');
    }
  };

  const defaultSections: FooterSection[] = [
    {
      title: 'Shop',
      links: [
        { label: 'All Products', href: '/products' },
        { label: 'New Arrivals', href: '/products?filter=new' },
        { label: 'Best Sellers', href: '/products?filter=bestsellers' },
        { label: 'Sale', href: '/products?filter=sale' },
      ],
    },
    {
      title: 'Customer Service',
      links: [
        { label: 'Contact Us', href: '/contact' },
        { label: 'FAQs', href: '/faqs' },
        { label: 'Shipping Info', href: '/shipping' },
        { label: 'Returns & Exchanges', href: '/returns' },
      ],
    },
    {
      title: 'About',
      links: [
        { label: 'Our Story', href: '/about' },
        { label: 'Blog', href: '/blog' },
        { label: 'Careers', href: '/careers' },
        { label: 'Press', href: '/press' },
      ],
    },
  ];

  const footerSections = sections.length > 0 ? sections : defaultSections;

  return (
    <footer className={cn('bg-muted/30 border-t', className)}>
      {/* Trust Badges */}
      {showTrustBadges && (
        <div className="border-b">
          <div className="container mx-auto px-4 py-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <Truck className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h4 className="font-semibold">Free Shipping</h4>
                  <p className="text-sm text-muted-foreground">On orders over $50</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <Shield className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h4 className="font-semibold">Secure Payment</h4>
                  <p className="text-sm text-muted-foreground">100% secure checkout</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <CreditCard className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h4 className="font-semibold">Easy Returns</h4>
                  <p className="text-sm text-muted-foreground">30-day return policy</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Footer */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          {/* Brand Column */}
          <div className="lg:col-span-2">
            <Link to="/" className="inline-block mb-4">
              {logo ? (
                <img src={logo} alt={storeName} className="h-10 object-contain" />
              ) : (
                <span className="text-2xl font-bold">{storeName}</span>
              )}
            </Link>
            {description && (
              <p className="text-muted-foreground mb-6 max-w-sm">
                {description}
              </p>
            )}

            {/* Contact Info */}
            {contactInfo && (
              <div className="space-y-3 mb-6">
                {contactInfo.email && (
                  <a 
                    href={`mailto:${contactInfo.email}`}
                    className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <Mail className="h-4 w-4" />
                    {contactInfo.email}
                  </a>
                )}
                {contactInfo.phone && (
                  <a 
                    href={`tel:${contactInfo.phone}`}
                    className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <Phone className="h-4 w-4" />
                    {contactInfo.phone}
                  </a>
                )}
                {contactInfo.address && (
                  <p className="flex items-start gap-2 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4 shrink-0 mt-0.5" />
                    {contactInfo.address}
                  </p>
                )}
              </div>
            )}

            {/* Social Links */}
            {socialLinks.length > 0 && (
              <div className="flex items-center gap-2">
                {socialLinks.map((social) => {
                  const Icon = socialIcons[social.platform];
                  return (
                    <a
                      key={social.platform}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-10 w-10 rounded-full bg-muted flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors"
                    >
                      <Icon className="h-5 w-5" />
                    </a>
                  );
                })}
              </div>
            )}
          </div>

          {/* Link Sections */}
          {footerSections.map((section) => (
            <div key={section.title}>
              <h3 className="font-semibold mb-4">{section.title}</h3>
              <ul className="space-y-3">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      to={link.href}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Newsletter */}
        {showNewsletter && (
          <div className="mt-12 pt-8 border-t">
            <div className="max-w-md">
              <h3 className="font-semibold mb-2">Subscribe to our newsletter</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Get the latest updates on new products and upcoming sales.
              </p>
              {subscribed ? (
                <p className="text-sm text-green-600 font-medium">
                  ✓ Thanks for subscribing!
                </p>
              ) : (
                <form onSubmit={handleNewsletterSubmit} className="flex gap-2">
                  <Input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="flex-1"
                    required
                  />
                  <Button type="submit">Subscribe</Button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Bar */}
      <div className="border-t">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">
              {copyrightText || `© ${new Date().getFullYear()} ${storeName}. All rights reserved.`}
            </p>

            {/* Payment Icons */}
            {showPaymentIcons && (
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground mr-2">We accept:</span>
                {/* Visa */}
                <div className="h-8 w-12 bg-white rounded border flex items-center justify-center">
                  <svg className="h-4" viewBox="0 0 48 16" fill="#1A1F71">
                    <path d="M19.5 0.5L16.8 15.5H13.3L16 0.5H19.5ZM33.3 10.1L35.1 4.9L36.2 10.1H33.3ZM37.2 15.5H40.5L37.6 0.5H34.6C33.8 0.5 33.1 1 32.8 1.7L27.2 15.5H31.1L31.8 13.5H36.7L37.2 15.5ZM28.8 10.6C28.8 6.5 23.2 6.3 23.2 4.5C23.2 3.9 23.8 3.3 25 3.1C25.6 3 27.2 2.9 28.9 3.7L29.5 0.9C28.6 0.6 27.5 0.2 26 0.2C22.3 0.2 19.8 2.1 19.7 4.9C19.7 6.9 21.5 8.1 22.9 8.8C24.3 9.5 24.8 10 24.8 10.6C24.7 11.5 23.7 12 22.6 12C20.8 12 19.7 11.5 18.8 11.1L18.2 14C19.2 14.4 20.9 14.8 22.7 14.8C26.6 14.9 28.8 13 28.8 10.6ZM14 0.5L8.3 15.5H4.3L1.6 3.3C1.4 2.5 1.2 2.2 0.5 1.8C-0.6 1.2 -0.1 0.9 0 0.5H6.6C7.5 0.5 8.2 1.1 8.4 2L9.9 10.1L13.8 0.5H14Z"/>
                  </svg>
                </div>
                {/* Mastercard */}
                <div className="h-8 w-12 bg-white rounded border flex items-center justify-center">
                  <svg className="h-5" viewBox="0 0 40 25" fill="none">
                    <circle cx="14" cy="12.5" r="10" fill="#EB001B"/>
                    <circle cx="26" cy="12.5" r="10" fill="#F79E1B"/>
                    <path d="M20 5.5C22.1 7.1 23.5 9.6 23.5 12.5C23.5 15.4 22.1 17.9 20 19.5C17.9 17.9 16.5 15.4 16.5 12.5C16.5 9.6 17.9 7.1 20 5.5Z" fill="#FF5F00"/>
                  </svg>
                </div>
                {/* PayPal */}
                <div className="h-8 w-12 bg-white rounded border flex items-center justify-center">
                  <svg className="h-4" viewBox="0 0 80 20" fill="#003087">
                    <path d="M30.2 6.7H26.5C26.3 6.7 26.1 6.9 26 7.1L24.6 16.2C24.5 16.4 24.7 16.5 24.9 16.5H26.7C26.9 16.5 27.1 16.3 27.2 16.1L27.6 13.5C27.7 13.3 27.9 13.1 28.1 13.1H29.3C31.8 13.1 33.2 11.9 33.6 9.5C33.8 8.4 33.6 7.6 33.1 7C32.5 6.8 31.5 6.7 30.2 6.7Z"/>
                  </svg>
                </div>
              </div>
            )}

            {/* Legal Links */}
            <div className="flex items-center gap-4 text-sm">
              <Link to="/privacy" className="text-muted-foreground hover:text-foreground">
                Privacy Policy
              </Link>
              <Link to="/terms" className="text-muted-foreground hover:text-foreground">
                Terms of Service
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default V2Footer;
