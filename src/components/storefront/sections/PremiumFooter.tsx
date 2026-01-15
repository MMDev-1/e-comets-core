import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Facebook, Twitter, Instagram, Youtube, Linkedin, 
  ChevronUp, Mail, Phone, MapPin, CreditCard,
  ShieldCheck, Truck, RotateCcw, Headphones
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MerchantThemeConfig } from '@/lib/themeConfig';
import { cn } from '@/lib/utils';

interface PremiumFooterProps {
  store: {
    name: string;
    slug: string;
    logo_url?: string | null;
    settings?: {
      contactInfo?: {
        email?: string;
        phone?: string;
        address?: string;
      };
      socialLinks?: {
        facebook?: string;
        twitter?: string;
        instagram?: string;
        youtube?: string;
        linkedin?: string;
      };
    } | null;
  };
  themeConfig?: MerchantThemeConfig;
  cmsPages?: Array<{ slug: string; title: string; footer_section?: string }>;
}

export function PremiumFooter({ store, themeConfig, cmsPages = [] }: PremiumFooterProps) {
  const footerConfig = themeConfig?.footer;
  const footerStyle = footerConfig?.style || 'mega';
  const columns = footerConfig?.columns || 4;
  const showNewsletter = footerConfig?.showNewsletter !== false;
  const showSocial = footerConfig?.showSocial !== false;
  const showPaymentIcons = footerConfig?.showPaymentIcons !== false;
  const showTrustBadges = footerConfig?.showTrustBadges !== false;
  const showBackToTop = footerConfig?.showBackToTop !== false;
  const copyrightText = footerConfig?.copyrightText || `© ${new Date().getFullYear()} ${store.name}. All rights reserved.`;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Group CMS pages by footer_section
  const groupedPages = cmsPages.reduce((acc, page) => {
    const section = page.footer_section || 'information';
    if (!acc[section]) acc[section] = [];
    acc[section].push(page);
    return acc;
  }, {} as Record<string, typeof cmsPages>);

  const contactInfo = store.settings?.contactInfo;
  const socialLinks = store.settings?.socialLinks;

  const trustBadges = [
    { icon: ShieldCheck, label: 'Secure Checkout' },
    { icon: Truck, label: 'Free Shipping' },
    { icon: RotateCcw, label: 'Easy Returns' },
    { icon: Headphones, label: '24/7 Support' },
  ];

  // Minimal footer style
  if (footerStyle === 'minimal') {
    return (
      <footer className="bg-muted/30 border-t border-border">
        <div className="container mx-auto px-4 py-12">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            {/* Logo */}
            <Link to={`/store/${store.slug}`} className="flex items-center gap-2">
              {store.logo_url ? (
                <img src={store.logo_url} alt={store.name} className="h-8 object-contain" />
              ) : (
                <span className="text-xl font-display font-semibold">{store.name}</span>
              )}
            </Link>

            {/* Quick Links */}
            <nav className="flex flex-wrap items-center justify-center gap-6">
              <Link to={`/store/${store.slug}/products`} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Shop
              </Link>
              <Link to={`/store/${store.slug}/about`} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                About
              </Link>
              <Link to={`/store/${store.slug}/contact`} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Contact
              </Link>
            </nav>

            {/* Social Links */}
            {showSocial && (
              <div className="flex items-center gap-4">
                {socialLinks?.instagram && (
                  <a href={socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground transition-colors">
                    <Instagram className="h-5 w-5" />
                  </a>
                )}
                {socialLinks?.facebook && (
                  <a href={socialLinks.facebook} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground transition-colors">
                    <Facebook className="h-5 w-5" />
                  </a>
                )}
                {socialLinks?.twitter && (
                  <a href={socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground transition-colors">
                    <Twitter className="h-5 w-5" />
                  </a>
                )}
              </div>
            )}
          </div>

          <div className="mt-8 pt-6 border-t border-border text-center">
            <p className="text-xs text-muted-foreground">{copyrightText}</p>
          </div>
        </div>
      </footer>
    );
  }

  // Centered footer style
  if (footerStyle === 'centered') {
    return (
      <footer className="bg-foreground text-background">
        <div className="container mx-auto px-4 py-16 text-center">
          {/* Logo */}
          <Link to={`/store/${store.slug}`} className="inline-block mb-6">
            {store.logo_url ? (
              <img src={store.logo_url} alt={store.name} className="h-12 object-contain mx-auto invert" />
            ) : (
              <span className="text-3xl font-display font-semibold">{store.name}</span>
            )}
          </Link>

          {/* Newsletter */}
          {showNewsletter && (
            <div className="max-w-md mx-auto mb-8">
              <p className="text-sm text-background/70 mb-4">
                Subscribe for exclusive offers and updates
              </p>
              <div className="flex gap-2">
                <Input 
                  type="email" 
                  placeholder="Enter your email" 
                  className="bg-background/10 border-background/20 text-background placeholder:text-background/50"
                />
                <Button variant="secondary">Subscribe</Button>
              </div>
            </div>
          )}

          {/* Social Links */}
          {showSocial && (
            <div className="flex items-center justify-center gap-6 mb-8">
              {socialLinks?.instagram && (
                <a href={socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="text-background/70 hover:text-background transition-colors">
                  <Instagram className="h-5 w-5" />
                </a>
              )}
              {socialLinks?.facebook && (
                <a href={socialLinks.facebook} target="_blank" rel="noopener noreferrer" className="text-background/70 hover:text-background transition-colors">
                  <Facebook className="h-5 w-5" />
                </a>
              )}
              {socialLinks?.twitter && (
                <a href={socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="text-background/70 hover:text-background transition-colors">
                  <Twitter className="h-5 w-5" />
                </a>
              )}
              {socialLinks?.youtube && (
                <a href={socialLinks.youtube} target="_blank" rel="noopener noreferrer" className="text-background/70 hover:text-background transition-colors">
                  <Youtube className="h-5 w-5" />
                </a>
              )}
            </div>
          )}

          {/* Payment Icons */}
          {showPaymentIcons && (
            <div className="flex items-center justify-center gap-3 mb-8">
              {['Visa', 'Mastercard', 'Amex', 'PayPal', 'Apple Pay'].map((brand) => (
                <div key={brand} className="h-6 w-10 bg-background/20 rounded flex items-center justify-center text-[8px] font-medium">
                  {brand}
                </div>
              ))}
            </div>
          )}

          <p className="text-xs text-background/60">{copyrightText}</p>
        </div>
      </footer>
    );
  }

  // Standard / Mega footer style
  return (
    <footer className="bg-muted/30 border-t border-border">
      {/* Trust Badges Bar */}
      {showTrustBadges && (
        <div className="border-b border-border">
          <div className="container mx-auto px-4 py-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {trustBadges.map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center justify-center gap-3 text-center">
                  <Icon className="h-5 w-5 text-primary" />
                  <span className="text-sm font-medium">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Footer */}
      <div className="container mx-auto px-4 py-12 lg:py-16">
        <div className={cn(
          'grid gap-8',
          columns === 2 && 'md:grid-cols-2',
          columns === 3 && 'md:grid-cols-3',
          columns === 4 && 'md:grid-cols-2 lg:grid-cols-4'
        )}>
          {/* Brand Column */}
          <div className="space-y-4">
            <Link to={`/store/${store.slug}`} className="inline-block">
              {store.logo_url ? (
                <img src={store.logo_url} alt={store.name} className="h-10 object-contain" />
              ) : (
                <span className="text-xl font-display font-semibold">{store.name}</span>
              )}
            </Link>
            
            {contactInfo && (
              <div className="space-y-2 text-sm text-muted-foreground">
                {contactInfo.email && (
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    <a href={`mailto:${contactInfo.email}`} className="hover:text-foreground transition-colors">
                      {contactInfo.email}
                    </a>
                  </div>
                )}
                {contactInfo.phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    <a href={`tel:${contactInfo.phone}`} className="hover:text-foreground transition-colors">
                      {contactInfo.phone}
                    </a>
                  </div>
                )}
                {contactInfo.address && (
                  <div className="flex items-start gap-2">
                    <MapPin className="h-4 w-4 mt-0.5" />
                    <span>{contactInfo.address}</span>
                  </div>
                )}
              </div>
            )}

            {/* Social Links */}
            {showSocial && (
              <div className="flex items-center gap-4 pt-2">
                {socialLinks?.instagram && (
                  <a href={socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                    <Instagram className="h-5 w-5" />
                  </a>
                )}
                {socialLinks?.facebook && (
                  <a href={socialLinks.facebook} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                    <Facebook className="h-5 w-5" />
                  </a>
                )}
                {socialLinks?.twitter && (
                  <a href={socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                    <Twitter className="h-5 w-5" />
                  </a>
                )}
                {socialLinks?.youtube && (
                  <a href={socialLinks.youtube} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                    <Youtube className="h-5 w-5" />
                  </a>
                )}
                {socialLinks?.linkedin && (
                  <a href={socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                    <Linkedin className="h-5 w-5" />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider mb-4">Shop</h4>
            <ul className="space-y-2">
              <li>
                <Link to={`/store/${store.slug}/products`} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <Link to={`/store/${store.slug}/collections/new`} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link to={`/store/${store.slug}/collections/bestsellers`} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Best Sellers
                </Link>
              </li>
              <li>
                <Link to={`/store/${store.slug}/collections/sale`} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Sale
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider mb-4">Customer Service</h4>
            <ul className="space-y-2">
              <li>
                <Link to={`/store/${store.slug}/contact`} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to={`/store/${store.slug}/shipping`} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Shipping Info
                </Link>
              </li>
              <li>
                <Link to={`/store/${store.slug}/returns`} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Returns & Exchanges
                </Link>
              </li>
              <li>
                <Link to={`/store/${store.slug}/faq`} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  FAQ
                </Link>
              </li>
              <li>
                <Link to={`/store/${store.slug}/track-order`} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Track Order
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          {showNewsletter && (
            <div>
              <h4 className="text-sm font-semibold uppercase tracking-wider mb-4">Newsletter</h4>
              <p className="text-sm text-muted-foreground mb-4">
                Subscribe for exclusive offers and updates
              </p>
              <div className="space-y-2">
                <Input 
                  type="email" 
                  placeholder="Your email address" 
                  className="h-10"
                />
                <Button className="w-full h-10">
                  Subscribe
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-border">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs text-muted-foreground">{copyrightText}</p>
            
            <div className="flex flex-wrap items-center gap-4">
              <Link to={`/store/${store.slug}/privacy`} className="text-xs text-muted-foreground hover:text-foreground transition-colors">
                Privacy Policy
              </Link>
              <Link to={`/store/${store.slug}/terms`} className="text-xs text-muted-foreground hover:text-foreground transition-colors">
                Terms of Service
              </Link>
            </div>

            {/* Payment Icons */}
            {showPaymentIcons && (
              <div className="flex items-center gap-2">
                {['Visa', 'MC', 'Amex', 'PayPal'].map((brand) => (
                  <div key={brand} className="h-5 w-8 bg-muted rounded flex items-center justify-center text-[8px] font-medium text-muted-foreground">
                    {brand}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Back to Top */}
      {showBackToTop && (
        <motion.button
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 h-12 w-12 bg-primary text-primary-foreground rounded-full shadow-lg flex items-center justify-center z-40 hover:bg-primary/90 transition-colors"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
        >
          <ChevronUp className="h-5 w-5" />
        </motion.button>
      )}
    </footer>
  );
}
