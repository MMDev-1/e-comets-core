import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { 
  Facebook, Instagram, Twitter, Youtube, Linkedin,
  ArrowRight, CreditCard, Loader2, Check
} from 'lucide-react';
import { ThemeConfig } from '@/lib/themes';
import { type LucideIcon } from 'lucide-react';

interface FooterLink {
  label: string;
  url: string;
}

interface SocialLinks {
  facebook?: string;
  instagram?: string;
  twitter?: string;
  youtube?: string;
  pinterest?: string;
  linkedin?: string;
}

interface ContactInfo {
  email?: string;
  phone?: string;
  address?: string;
}

interface CMSPage {
  id: string;
  title: string;
  slug: string;
  footer_section: string | null;
}

interface FooterSectionProps {
  store: {
    id: string;
    name: string;
    slug: string;
    logo_url?: string | null;
    description?: string | null;
    settings?: {
      footerLinks?: {
        quickLinks?: FooterLink[];
        supportLinks?: FooterLink[];
      };
      socialLinks?: SocialLinks;
      contactInfo?: ContactInfo;
      pageLayout?: unknown;
    } | null;
  };
  theme: ThemeConfig;
}

export function FooterSection({ store, theme }: FooterSectionProps) {
  const { toast } = useToast();
  const [cmsPages, setCmsPages] = useState<CMSPage[]>([]);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const settings = store.settings;

  useEffect(() => {
    async function fetchCMSPages() {
      const { data } = await supabase
        .from('cms_pages')
        .select('id, title, slug, footer_section')
        .eq('store_id', store.id)
        .eq('is_published', true)
        .eq('show_in_footer', true)
        .order('sort_order');
      
      setCmsPages(data || []);
    }
    
    if (store.id) {
      fetchCMSPages();
    }
  }, [store.id]);

  async function handleNewsletterSubmit(e: React.FormEvent) {
    e.preventDefault();
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newsletterEmail)) {
      toast({ title: 'Invalid email', description: 'Please enter a valid email address', variant: 'destructive' });
      return;
    }

    setSubscribing(true);
    try {
      const { error } = await supabase
        .from('newsletter_subscribers')
        .insert({
          store_id: store.id,
          email: newsletterEmail.trim().toLowerCase()
        });

      if (error) {
        if (error.code === '23505') {
          toast({ title: 'Already subscribed', description: 'This email is already subscribed to our newsletter' });
        } else {
          throw error;
        }
      } else {
        setSubscribed(true);
        setNewsletterEmail('');
        toast({ title: 'Subscribed!', description: 'Thank you for subscribing to our newsletter' });
      }
    } catch (error: any) {
      toast({ title: 'Error', description: 'Failed to subscribe. Please try again.', variant: 'destructive' });
    } finally {
      setSubscribing(false);
    }
  }

  // Group CMS pages by footer section
  const aboutPages = cmsPages.filter(p => p.footer_section === 'about');
  const supportPages = cmsPages.filter(p => p.footer_section === 'support');
  const legalPages = cmsPages.filter(p => p.footer_section === 'legal');
  const shopPages = cmsPages.filter(p => p.footer_section === 'shop');
  
  // Fallback links if no CMS pages
  const quickLinks = settings?.footerLinks?.quickLinks || (shopPages.length === 0 ? [
    { label: 'All Products', url: `/store/${store.slug}/products` },
    { label: 'Categories', url: `/store/${store.slug}/products` },
  ] : []);
  
  const supportLinks = settings?.footerLinks?.supportLinks || (supportPages.length === 0 ? [
    { label: 'Track Order', url: '/track-order' },
  ] : []);

  const socialLinks = settings?.socialLinks || {};

  const socialIcons: Record<string, LucideIcon> = {
    facebook: Facebook,
    instagram: Instagram,
    twitter: Twitter,
    youtube: Youtube,
    linkedin: Linkedin,
  };

  const activeSocials = Object.entries(socialLinks)
    .filter(([, url]) => url)
    .map(([platform, url]) => ({
      platform,
      url: url as string,
      Icon: socialIcons[platform] || Instagram,
    }));

  return (
    <footer className="bg-foreground text-background">
      {/* Newsletter Section */}
      <div className="border-b border-background/10">
        <div className="container mx-auto px-4 py-12 md:py-16">
          <div className="max-w-xl mx-auto text-center">
            <h3 
              className="text-xl md:text-2xl font-light mb-3"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Join Our Newsletter
            </h3>
            <p className="text-background/60 text-sm mb-6">
              Be the first to know about new collections, exclusive offers, and more.
            </p>
            {subscribed ? (
              <div className="flex items-center justify-center gap-2 text-background py-3">
                <Check className="h-5 w-5" />
                <span>Thank you for subscribing!</span>
              </div>
            ) : (
              <form onSubmit={handleNewsletterSubmit} className="flex gap-2">
                <Input 
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter your email" 
                  className="h-11 bg-background/10 border-background/20 text-background placeholder:text-background/40 rounded-none focus:border-background/40"
                  required
                  maxLength={255}
                />
                <Button 
                  type="submit"
                  disabled={subscribing}
                  className="h-11 px-6 bg-background text-foreground hover:bg-background/90 rounded-none text-xs uppercase tracking-[0.1em]"
                >
                  {subscribing ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      Subscribe
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="container mx-auto px-4 py-12 md:py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 md:gap-12">
          {/* Brand Column */}
          <div className="col-span-2 md:col-span-1 lg:col-span-2">
            <Link to={`/store/${store.slug}`}>
              <h4 
                className="text-lg md:text-xl font-light tracking-[0.15em] uppercase mb-4"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {store.name}
              </h4>
            </Link>
            <p className="text-background/60 text-sm leading-relaxed mb-6 max-w-xs">
              {store.description || 'Discover our curated collection designed to elevate your everyday.'}
            </p>
            {/* Social Links */}
            <div className="flex gap-3">
              {activeSocials.length > 0 ? (
                activeSocials.map(({ platform, url, Icon }) => (
                  <a
                    key={platform}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-9 w-9 rounded-full bg-background/10 flex items-center justify-center hover:bg-background/20 transition-colors"
                    aria-label={platform}
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                ))
              ) : (
                <>
                  <a href="#" className="h-9 w-9 rounded-full bg-background/10 flex items-center justify-center hover:bg-background/20 transition-colors" aria-label="Instagram">
                    <Instagram className="h-4 w-4" />
                  </a>
                  <a href="#" className="h-9 w-9 rounded-full bg-background/10 flex items-center justify-center hover:bg-background/20 transition-colors" aria-label="Facebook">
                    <Facebook className="h-4 w-4" />
                  </a>
                  <a href="#" className="h-9 w-9 rounded-full bg-background/10 flex items-center justify-center hover:bg-background/20 transition-colors" aria-label="Twitter">
                    <Twitter className="h-4 w-4" />
                  </a>
                </>
              )}
            </div>
          </div>

          {/* Shop Links */}
          <div>
            <h5 className="text-xs font-medium uppercase tracking-[0.2em] mb-4">Shop</h5>
            <ul className="space-y-2">
              {shopPages.map((page) => (
                <li key={page.id}>
                  <Link to={`/store/${store.slug}/page/${page.slug}`} className="text-sm text-background/60 hover:text-background transition-colors">
                    {page.title}
                  </Link>
                </li>
              ))}
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <Link to={link.url} className="text-sm text-background/60 hover:text-background transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Help Links */}
          <div>
            <h5 className="text-xs font-medium uppercase tracking-[0.2em] mb-4">Help</h5>
            <ul className="space-y-2">
              {supportPages.map((page) => (
                <li key={page.id}>
                  <Link to={`/store/${store.slug}/page/${page.slug}`} className="text-sm text-background/60 hover:text-background transition-colors">
                    {page.title}
                  </Link>
                </li>
              ))}
              {supportLinks.map((link) => (
                <li key={link.label}>
                  <Link to={link.url} className="text-sm text-background/60 hover:text-background transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* About Links */}
          <div>
            <h5 className="text-xs font-medium uppercase tracking-[0.2em] mb-4">About</h5>
            <ul className="space-y-2">
              {aboutPages.map((page) => (
                <li key={page.id}>
                  <Link to={`/store/${store.slug}/page/${page.slug}`} className="text-sm text-background/60 hover:text-background transition-colors">
                    {page.title}
                  </Link>
                </li>
              ))}
              {aboutPages.length === 0 && (
                <>
                  <li>
                    <Link to={`/store/${store.slug}/page/about`} className="text-sm text-background/60 hover:text-background transition-colors">
                      About Us
                    </Link>
                  </li>
                  <li>
                    <Link to={`/store/${store.slug}/page/contact`} className="text-sm text-background/60 hover:text-background transition-colors">
                      Contact
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-background/10">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-background/50">
            <p>© {new Date().getFullYear()} {store.name}. All rights reserved.</p>
            <div className="flex items-center gap-4">
              {legalPages.map((page) => (
                <span key={page.id}>
                  <Link to={`/store/${store.slug}/page/${page.slug}`} className="hover:text-background transition-colors">
                    {page.title}
                  </Link>
                  {legalPages.indexOf(page) < legalPages.length - 1 && <span className="ml-4">·</span>}
                </span>
              ))}
              {legalPages.length === 0 && (
                <>
                  <Link to={`/store/${store.slug}/page/privacy-policy`} className="hover:text-background transition-colors">Privacy Policy</Link>
                  <span>·</span>
                  <Link to={`/store/${store.slug}/page/terms-of-service`} className="hover:text-background transition-colors">Terms of Service</Link>
                </>
              )}
            </div>
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4" />
              <span>Secure Checkout</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
