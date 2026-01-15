import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ChevronRight, FileText, Send, Loader2 } from 'lucide-react';
import { ThemeId, applyThemeToDocument, getThemeConfig } from '@/lib/themes';
import { AysumHeader } from '@/components/storefront/sections/AysumHeader';
import { FooterSection } from '@/components/storefront/sections/FooterSection';
import { TopUtilityBar } from '@/components/storefront/sections/TopUtilityBar';
import { WishlistProvider } from '@/hooks/useWishlist';
import { useCart } from '@/hooks/useCart';
import { useAuth } from '@/hooks/useAuth';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { CustomerAuth } from '@/components/storefront/CustomerAuth';
import { CustomerAccount } from '@/components/storefront/CustomerAccount';
import { useToast } from '@/hooks/use-toast';

interface CMSPageData {
  id: string;
  title: string;
  slug: string;
  content: string | null;
  meta_title: string | null;
  meta_description: string | null;
}

interface StoreData {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  theme: ThemeId;
  logo_url: string | null;
  settings: any;
}

interface Category {
  id: string;
  name: string;
  slug: string;
  image_url?: string | null;
  parent_id?: string | null;
  children?: Category[];
}

export default function CMSPage() {
  const { storeSlug, pageSlug } = useParams();
  const { user, signOut } = useAuth();
  const { cartItems } = useCart();
  const { toast } = useToast();
  const [page, setPage] = useState<CMSPageData | null>(null);
  const [store, setStore] = useState<StoreData | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const [showAccount, setShowAccount] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Contact form state
  const [contactForm, setContactForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sendingContact, setSendingContact] = useState(false);

  useEffect(() => {
    fetchData();
    return () => { document.documentElement.removeAttribute('style'); };
  }, [storeSlug, pageSlug]);

  async function fetchData() {
    if (!storeSlug || !pageSlug) {
      setLoading(false);
      return;
    }

    // Fetch store
    const { data: storeData } = await supabase
      .from('stores')
      .select('id, name, slug, description, theme, logo_url, settings')
      .eq('slug', storeSlug)
      .eq('is_active', true)
      .maybeSingle();

    if (!storeData) {
      setLoading(false);
      return;
    }

    setStore(storeData as StoreData);
    applyThemeToDocument(storeData.theme as ThemeId, false);

    // Fetch categories
    const { data: catsData } = await supabase
      .from('categories')
      .select('id, name, slug, image_url, parent_id')
      .eq('store_id', storeData.id)
      .eq('is_active', true)
      .order('sort_order');

    const allCats = catsData || [];
    const parentCats = allCats.filter(c => !c.parent_id);
    const catsWithChildren = parentCats.map(parent => ({
      ...parent,
      children: allCats.filter(c => c.parent_id === parent.id)
    }));
    setCategories(catsWithChildren);

    // Fetch CMS page
    const { data: pageData } = await supabase
      .from('cms_pages')
      .select('id, title, slug, content, meta_title, meta_description')
      .eq('store_id', storeData.id)
      .eq('slug', pageSlug)
      .eq('is_published', true)
      .maybeSingle();

    setPage(pageData);
    setLoading(false);

    // Set page title
    if (pageData?.meta_title) {
      document.title = pageData.meta_title;
    } else if (pageData?.title) {
      document.title = `${pageData.title} | ${storeData.name}`;
    }
  }

  async function handleContactSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!store) return;

    // Basic validation
    if (!contactForm.name.trim() || !contactForm.email.trim() || !contactForm.subject.trim() || !contactForm.message.trim()) {
      toast({ title: 'Error', description: 'Please fill in all fields', variant: 'destructive' });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(contactForm.email)) {
      toast({ title: 'Error', description: 'Please enter a valid email address', variant: 'destructive' });
      return;
    }

    setSendingContact(true);
    try {
      const { data, error } = await supabase.functions.invoke('send-contact-email', {
        body: {
          storeId: store.id,
          name: contactForm.name.trim(),
          email: contactForm.email.trim(),
          subject: contactForm.subject.trim(),
          message: contactForm.message.trim()
        }
      });

      if (error) throw error;

      toast({ title: 'Message sent!', description: 'Thank you for contacting us. We\'ll get back to you soon.' });
      setContactForm({ name: '', email: '', subject: '', message: '' });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message || 'Failed to send message', variant: 'destructive' });
    } finally {
      setSendingContact(false);
    }
  }

  const isContactPage = pageSlug === 'contact';
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const theme = store ? getThemeConfig(store.theme) : getThemeConfig('fashion');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="h-16 w-16 rounded-full bg-primary/20" />
          <div className="h-4 w-32 rounded bg-muted" />
        </div>
      </div>
    );
  }

  if (!store) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4">
        <FileText className="h-16 w-16 text-muted-foreground mb-4" />
        <h1 className="text-2xl font-bold text-foreground mb-2">Store Not Found</h1>
        <Button asChild><Link to="/">Go Home</Link></Button>
      </div>
    );
  }

  if (!page) {
    return (
      <WishlistProvider storeId={store.id}>
        <div className="min-h-screen bg-background" style={{ fontFamily: 'var(--font-body)' }}>
          <TopUtilityBar theme={theme} />
          <AysumHeader
            store={store}
            categories={categories}
            selectedCategory={selectedCategory}
            onCategorySelect={setSelectedCategory}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            cartCount={cartCount}
            user={user}
            onSignIn={() => setAuthDialogOpen(true)}
            onSignOut={signOut}
            onAccountClick={() => setShowAccount(true)}
            theme={theme}
          />
          <div className="container mx-auto px-4 py-20 text-center">
            <FileText className="h-16 w-16 mx-auto text-muted-foreground/30 mb-6" />
            <h1 className="text-2xl font-light text-foreground mb-4" style={{ fontFamily: 'var(--font-display)' }}>Page Not Found</h1>
            <p className="text-muted-foreground mb-6">The page you're looking for doesn't exist.</p>
            <Button asChild><Link to={`/store/${storeSlug}`}>Back to Store</Link></Button>
          </div>
          <FooterSection store={store} theme={theme} />
        </div>
      </WishlistProvider>
    );
  }

  return (
    <WishlistProvider storeId={store.id}>
      <div className="min-h-screen bg-background" style={{ fontFamily: 'var(--font-body)' }}>
        <TopUtilityBar theme={theme} />
        <AysumHeader
          store={store}
          categories={categories}
          selectedCategory={selectedCategory}
          onCategorySelect={setSelectedCategory}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          cartCount={cartCount}
          user={user}
          onSignIn={() => setAuthDialogOpen(true)}
          onSignOut={signOut}
          onAccountClick={() => setShowAccount(true)}
          theme={theme}
        />

        {/* Breadcrumb */}
        <div className="border-b border-border/30">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Link to={`/store/${storeSlug}`} className="hover:text-foreground transition-colors">
                Home
              </Link>
              <ChevronRight className="h-4 w-4" />
              <span className="text-foreground">{page.title}</span>
            </div>
          </div>
        </div>

        {/* Page Title */}
        <div className="border-b border-border/30 py-12 md:py-16 text-center">
          <h1 className="text-3xl md:text-4xl font-light text-foreground tracking-[-0.02em]" style={{ fontFamily: 'var(--font-display)' }}>
            {page.title}
          </h1>
        </div>

        {/* Page Content */}
        <div className="container mx-auto px-4 py-12 md:py-16">
          <div className="max-w-3xl mx-auto">
            {page.content && (
              <div className="prose prose-lg prose-gray dark:prose-invert mb-12" dangerouslySetInnerHTML={{ __html: page.content }} />
            )}
            
            {/* Contact Form for Contact Page */}
            {isContactPage && (
              <div className="border border-border rounded-lg p-6 md:p-8 bg-card">
                <h2 className="text-xl font-medium text-foreground mb-6" style={{ fontFamily: 'var(--font-display)' }}>
                  Send us a Message
                </h2>
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="name">Your Name</Label>
                      <Input
                        id="name"
                        value={contactForm.name}
                        onChange={(e) => setContactForm(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="John Doe"
                        required
                        maxLength={100}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address</Label>
                      <Input
                        id="email"
                        type="email"
                        value={contactForm.email}
                        onChange={(e) => setContactForm(prev => ({ ...prev, email: e.target.value }))}
                        placeholder="john@example.com"
                        required
                        maxLength={255}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="subject">Subject</Label>
                    <Input
                      id="subject"
                      value={contactForm.subject}
                      onChange={(e) => setContactForm(prev => ({ ...prev, subject: e.target.value }))}
                      placeholder="How can we help you?"
                      required
                      maxLength={200}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="message">Message</Label>
                    <Textarea
                      id="message"
                      value={contactForm.message}
                      onChange={(e) => setContactForm(prev => ({ ...prev, message: e.target.value }))}
                      placeholder="Tell us more about your inquiry..."
                      rows={5}
                      required
                      maxLength={2000}
                    />
                  </div>
                  <Button type="submit" disabled={sendingContact} className="w-full md:w-auto">
                    {sendingContact ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4 mr-2" />
                        Send Message
                      </>
                    )}
                  </Button>
                </form>
              </div>
            )}
            
            {!page.content && !isContactPage && (
              <p className="text-muted-foreground text-center">This page has no content yet.</p>
            )}
          </div>
        </div>

        <FooterSection store={store} theme={theme} />

        {/* Auth Dialog */}
        <Dialog open={authDialogOpen} onOpenChange={setAuthDialogOpen}>
          <DialogContent className="p-0 border-0 bg-transparent shadow-none max-w-md">
            <CustomerAuth storeSlug={store.slug} storeId={store.id} storeName={store.name} onSuccess={() => setAuthDialogOpen(false)} onClose={() => setAuthDialogOpen(false)} />
          </DialogContent>
        </Dialog>

        {/* Account Dialog */}
        <Dialog open={showAccount} onOpenChange={setShowAccount}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            {user && store && <CustomerAccount user={user} storeSlug={store.slug} storeId={store.id} onSignOut={() => { signOut(); setShowAccount(false); }} />}
          </DialogContent>
        </Dialog>
      </div>
    </WishlistProvider>
  );
}
