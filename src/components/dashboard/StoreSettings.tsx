import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useStore } from '@/hooks/useStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { 
  Loader2, Store, Upload, Link as LinkIcon, ExternalLink, Share2, Phone, Mail, MapPin, 
  Plus, Trash2, Globe, MessageCircle, Search, Image, Settings, Palette, FileText,
  CheckCircle, AlertCircle, Eye, Copy, Instagram, Facebook, Twitter, Youtube, 
  CircleDot, Sparkles, Save
} from 'lucide-react';

interface FooterLink {
  label: string;
  url: string;
}

interface SocialLinks {
  facebook: string;
  instagram: string;
  twitter: string;
  youtube: string;
  tiktok: string;
}

interface ContactInfo {
  email: string;
  phone: string;
  whatsapp: string;
  address: string;
}

interface SEOSettings {
  metaTitle: string;
  metaDescription: string;
  ogImage: string;
  keywords: string;
}

interface StoreSettingsData {
  footerLinks?: {
    quickLinks: FooterLink[];
    supportLinks: FooterLink[];
  };
  socialLinks?: SocialLinks;
  contactInfo?: ContactInfo;
  seo?: SEOSettings;
}

const COLOR_PRESETS = [
  { name: 'Ocean', color: '#0EA5E9' },
  { name: 'Forest', color: '#22C55E' },
  { name: 'Sunset', color: '#F97316' },
  { name: 'Berry', color: '#EC4899' },
  { name: 'Royal', color: '#8B5CF6' },
  { name: 'Slate', color: '#64748B' },
];

export function StoreSettings() {
  const { store, setStore } = useStore();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('general');

  // Basic Info
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');
  const [primaryColor, setPrimaryColor] = useState('#00b4ff');

  // Footer & Social
  const [quickLinks, setQuickLinks] = useState<FooterLink[]>([
    { label: 'Shop All', url: '/products' },
    { label: 'New Arrivals', url: '/products?sort=newest' },
    { label: 'Best Sellers', url: '/products?sort=bestseller' },
    { label: 'Sale', url: '/products?sale=true' },
  ]);
  const [supportLinks, setSupportLinks] = useState<FooterLink[]>([
    { label: 'Contact Us', url: '/page/contact' },
    { label: 'Shipping Info', url: '/page/shipping' },
    { label: 'Returns', url: '/page/returns' },
    { label: 'FAQ', url: '/page/faq' },
  ]);
  const [socialLinks, setSocialLinks] = useState<SocialLinks>({
    facebook: '',
    instagram: '',
    twitter: '',
    youtube: '',
    tiktok: '',
  });
  const [contactInfo, setContactInfo] = useState<ContactInfo>({
    email: '',
    phone: '',
    whatsapp: '',
    address: '',
  });

  // SEO Settings
  const [seoSettings, setSeoSettings] = useState<SEOSettings>({
    metaTitle: '',
    metaDescription: '',
    ogImage: '',
    keywords: '',
  });

  useEffect(() => {
    if (store) {
      setName(store.name);
      setDescription(store.description || '');
      setLogoUrl(store.logo_url || '');
      setBannerUrl(store.banner_url || '');
      setPrimaryColor(store.primary_color || '#00b4ff');

      const settings = store.settings as StoreSettingsData | null;
      if (settings?.footerLinks) {
        if (settings.footerLinks.quickLinks) setQuickLinks(settings.footerLinks.quickLinks);
        if (settings.footerLinks.supportLinks) setSupportLinks(settings.footerLinks.supportLinks);
      }
      if (settings?.socialLinks) setSocialLinks(settings.socialLinks);
      if (settings?.contactInfo) setContactInfo(settings.contactInfo);
      if (settings?.seo) setSeoSettings(settings.seo);
    }
  }, [store]);

  // Calculate completion stats
  const getCompletionStats = () => {
    const items = [
      { label: 'Store Name', completed: !!name },
      { label: 'Description', completed: !!description },
      { label: 'Logo', completed: !!logoUrl },
      { label: 'Banner', completed: !!bannerUrl },
      { label: 'SEO Title', completed: !!seoSettings.metaTitle },
      { label: 'SEO Description', completed: !!seoSettings.metaDescription },
      { label: 'Contact Info', completed: !!(contactInfo.email || contactInfo.phone) },
      { label: 'Social Links', completed: Object.values(socialLinks).some(v => v) },
    ];
    
    const completed = items.filter(i => i.completed).length;
    return { items, completed, total: items.length, percentage: Math.round((completed / items.length) * 100) };
  };

  const stats = getCompletionStats();
  const socialCount = Object.values(socialLinks).filter(v => v).length;
  const footerLinksCount = quickLinks.length + supportLinks.length;

  async function uploadImage(file: File, type: 'logo' | 'banner') {
    if (!store) return null;
    
    const fileExt = file.name.split('.').pop();
    const fileName = `${store.id}/${type}-${Date.now()}.${fileExt}`;
    
    const { error: uploadError } = await supabase.storage
      .from('store-media')
      .upload(fileName, file, { upsert: true });

    if (uploadError) {
      toast({ title: 'Error', description: 'Failed to upload image', variant: 'destructive' });
      return null;
    }

    const { data: { publicUrl } } = supabase.storage
      .from('store-media')
      .getPublicUrl(fileName);

    return publicUrl;
  }

  async function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    const url = await uploadImage(file, 'logo');
    if (url) setLogoUrl(url);
    setLoading(false);
  }

  async function handleBannerUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    const url = await uploadImage(file, 'banner');
    if (url) setBannerUrl(url);
    setLoading(false);
  }

  async function handleSave() {
    if (!store || !name.trim()) {
      toast({ title: 'Error', description: 'Store name is required', variant: 'destructive' });
      return;
    }

    setSaving(true);

    const existingSettings = (store.settings as Record<string, unknown>) || {};
    const newSettings: Record<string, unknown> = {
      ...existingSettings,
      footerLinks: { 
        quickLinks: quickLinks.map(l => ({ label: l.label, url: l.url })), 
        supportLinks: supportLinks.map(l => ({ label: l.label, url: l.url })) 
      },
      socialLinks: { ...socialLinks },
      contactInfo: { ...contactInfo },
      seo: { ...seoSettings },
    };

    const { error, data } = await supabase
      .from('stores')
      .update({
        name: name.trim(),
        description: description.trim() || null,
        logo_url: logoUrl.trim() || null,
        banner_url: bannerUrl.trim() || null,
        primary_color: primaryColor,
        settings: newSettings as never,
      })
      .eq('id', store.id)
      .select()
      .single();

    if (error) {
      toast({ title: 'Error', description: 'Failed to update store settings', variant: 'destructive' });
    } else {
      toast({ title: 'Settings saved successfully!' });
      if (data) setStore(data as typeof store);
    }
    setSaving(false);
  }

  const addLink = (type: 'quick' | 'support') => {
    if (type === 'quick') {
      setQuickLinks([...quickLinks, { label: '', url: '' }]);
    } else {
      setSupportLinks([...supportLinks, { label: '', url: '' }]);
    }
  };

  const updateLink = (type: 'quick' | 'support', index: number, field: 'label' | 'url', value: string) => {
    if (type === 'quick') {
      const updated = [...quickLinks];
      updated[index][field] = value;
      setQuickLinks(updated);
    } else {
      const updated = [...supportLinks];
      updated[index][field] = value;
      setSupportLinks(updated);
    }
  };

  const removeLink = (type: 'quick' | 'support', index: number) => {
    if (type === 'quick') {
      setQuickLinks(quickLinks.filter((_, i) => i !== index));
    } else {
      setSupportLinks(supportLinks.filter((_, i) => i !== index));
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: 'Copied to clipboard!' });
  };

  if (!store) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const storeUrl = `${window.location.origin}/store/${store.slug}`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-foreground">Store Settings</h2>
          <p className="text-muted-foreground">Configure your store details, branding, SEO and more</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={() => window.open(storeUrl, '_blank')}>
            <Eye className="h-4 w-4 mr-2" />
            Preview
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
            Save Changes
          </Button>
        </div>
      </div>

      {/* Progress Overview */}
      <Card className="border-primary/20">
        <CardContent className="pt-6">
          <div className="flex flex-col lg:flex-row lg:items-center gap-6">
            <div className="flex-1 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-primary" />
                  <span className="font-medium">Store Setup Progress</span>
                </div>
                <span className="text-sm text-muted-foreground">{stats.completed}/{stats.total} completed</span>
              </div>
              <Progress value={stats.percentage} className="h-2" />
              <div className="flex flex-wrap gap-2">
                {stats.items.map((item, i) => (
                  <Badge 
                    key={i} 
                    variant={item.completed ? 'default' : 'outline'}
                    className="gap-1.5"
                  >
                    {item.completed ? (
                      <CheckCircle className="h-3 w-3" />
                    ) : (
                      <CircleDot className="h-3 w-3" />
                    )}
                    {item.label}
                  </Badge>
                ))}
              </div>
            </div>
            <Separator orientation="vertical" className="hidden lg:block h-20" />
            <div className="flex items-center gap-4">
              <div className="text-center">
                <p className="text-3xl font-bold text-primary">{stats.percentage}%</p>
                <p className="text-xs text-muted-foreground">Complete</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Store URL */}
      <Card className="bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
        <CardContent className="py-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center">
                <Globe className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Store URL</p>
                <p className="font-mono text-sm">{storeUrl}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => copyToClipboard(storeUrl)}>
                <Copy className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={() => window.open(storeUrl, '_blank')}>
                <ExternalLink className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="w-full justify-start bg-muted/50 p-1 h-auto flex-wrap">
          <TabsTrigger value="general" className="gap-2 data-[state=active]:bg-background">
            <Store className="h-4 w-4" />
            General
          </TabsTrigger>
          <TabsTrigger value="branding" className="gap-2 data-[state=active]:bg-background">
            <Palette className="h-4 w-4" />
            Branding
          </TabsTrigger>
          <TabsTrigger value="seo" className="gap-2 data-[state=active]:bg-background">
            <Search className="h-4 w-4" />
            SEO
          </TabsTrigger>
          <TabsTrigger value="footer" className="gap-2 data-[state=active]:bg-background">
            <FileText className="h-4 w-4" />
            Footer
          </TabsTrigger>
          <TabsTrigger value="contact" className="gap-2 data-[state=active]:bg-background">
            <Share2 className="h-4 w-4" />
            Contact
          </TabsTrigger>
        </TabsList>

        {/* General Tab */}
        <TabsContent value="general" className="space-y-6">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <Store className="h-5 w-5 text-muted-foreground" />
                Basic Information
              </CardTitle>
              <CardDescription>Essential details that define your store</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Store Name <span className="text-destructive">*</span></Label>
                  <Input 
                    id="name" 
                    value={name} 
                    onChange={(e) => setName(e.target.value)} 
                    placeholder="My Awesome Store" 
                    className="h-11"
                  />
                  <p className="text-xs text-muted-foreground">Appears in header and browser tab</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="slug">Store Slug</Label>
                  <div className="flex items-center gap-2">
                    <Input 
                      id="slug" 
                      value={store.slug} 
                      readOnly 
                      className="bg-muted font-mono h-11" 
                    />
                    <Button variant="outline" size="icon" className="h-11 w-11 shrink-0" onClick={() => copyToClipboard(store.slug)}>
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">Unique identifier (read-only)</p>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Store Description</Label>
                <Textarea 
                  id="description" 
                  value={description} 
                  onChange={(e) => setDescription(e.target.value)} 
                  placeholder="Tell customers what makes your store special..." 
                  rows={4}
                  className="resize-none"
                />
                <p className="text-xs text-muted-foreground">Shown in footer and used for SEO</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Branding Tab */}
        <TabsContent value="branding" className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Logo */}
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Image className="h-5 w-5 text-muted-foreground" />
                  Store Logo
                </CardTitle>
                <CardDescription>Recommended: 200×200px, PNG or SVG</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-6">
                  <div className="relative h-24 w-24 rounded-2xl border-2 border-dashed border-border flex items-center justify-center overflow-hidden bg-muted/50 shrink-0 group">
                    {logoUrl ? (
                      <>
                        <img src={logoUrl} alt="Logo" className="h-full w-full object-cover" />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <Button variant="secondary" size="sm" onClick={() => setLogoUrl('')}>
                            Remove
                          </Button>
                        </div>
                      </>
                    ) : (
                      <Store className="h-10 w-10 text-muted-foreground/50" />
                    )}
                  </div>
                  <div className="flex-1 space-y-3">
                    <Label htmlFor="logo-upload" className="cursor-pointer">
                      <div className="flex items-center gap-2 text-sm text-primary hover:underline font-medium">
                        <Upload className="h-4 w-4" />
                        {logoUrl ? 'Replace Logo' : 'Upload Logo'}
                      </div>
                    </Label>
                    <input 
                      id="logo-upload" 
                      type="file" 
                      accept="image/*" 
                      className="hidden" 
                      onChange={handleLogoUpload}
                    />
                    <p className="text-xs text-muted-foreground">
                      Your logo appears in the header, emails, and social shares
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Banner */}
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Image className="h-5 w-5 text-muted-foreground" />
                  Store Banner
                </CardTitle>
                <CardDescription>Recommended: 1920×600px, JPG or PNG</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="relative h-32 rounded-xl border-2 border-dashed border-border flex items-center justify-center overflow-hidden bg-muted/50 group">
                  {bannerUrl ? (
                    <>
                      <img src={bannerUrl} alt="Banner" className="h-full w-full object-cover" />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Button variant="secondary" size="sm" onClick={() => setBannerUrl('')}>
                          Remove
                        </Button>
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-muted-foreground/50">
                      <Image className="h-8 w-8" />
                      <span className="text-xs">No banner uploaded</span>
                    </div>
                  )}
                </div>
                <Label htmlFor="banner-upload" className="cursor-pointer block">
                  <div className="flex items-center gap-2 text-sm text-primary hover:underline font-medium">
                    <Upload className="h-4 w-4" />
                    {bannerUrl ? 'Replace Banner' : 'Upload Banner'}
                  </div>
                </Label>
                <input 
                  id="banner-upload" 
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  onChange={handleBannerUpload}
                />
              </CardContent>
            </Card>
          </div>

          {/* Brand Color */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <Palette className="h-5 w-5 text-muted-foreground" />
                Brand Color
              </CardTitle>
              <CardDescription>Primary color used throughout your store</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <div 
                  className="h-14 w-14 rounded-xl border-2 border-border shadow-inner shrink-0"
                  style={{ backgroundColor: primaryColor }}
                />
                <div className="flex-1 max-w-xs">
                  <Label htmlFor="color">Custom Color</Label>
                  <div className="flex items-center gap-2 mt-1.5">
                    <Input 
                      id="color"
                      type="color" 
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="h-11 w-16 p-1 cursor-pointer"
                    />
                    <Input 
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="font-mono h-11 uppercase"
                      maxLength={7}
                    />
                  </div>
                </div>
              </div>
              <Separator />
              <div className="space-y-2">
                <Label>Quick Presets</Label>
                <div className="flex flex-wrap gap-2">
                  {COLOR_PRESETS.map((preset) => (
                    <button
                      key={preset.color}
                      onClick={() => setPrimaryColor(preset.color)}
                      className={`h-10 w-10 rounded-lg border-2 transition-all hover:scale-110 ${
                        primaryColor === preset.color ? 'border-foreground ring-2 ring-offset-2 ring-offset-background ring-primary' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: preset.color }}
                      title={preset.name}
                    />
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* SEO Tab */}
        <TabsContent value="seo" className="space-y-6">
          <Card>
            <CardHeader className="pb-4">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Search className="h-5 w-5 text-muted-foreground" />
                    Search Engine Optimization
                  </CardTitle>
                  <CardDescription>Improve your store's visibility in search results</CardDescription>
                </div>
                <Badge variant={seoSettings.metaTitle && seoSettings.metaDescription ? 'default' : 'secondary'}>
                  {seoSettings.metaTitle && seoSettings.metaDescription ? 'Configured' : 'Needs Setup'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="metaTitle">Meta Title</Label>
                  <span className={`text-xs ${(seoSettings.metaTitle?.length || 0) > 60 ? 'text-destructive' : 'text-muted-foreground'}`}>
                    {seoSettings.metaTitle?.length || 0}/60
                  </span>
                </div>
                <Input 
                  id="metaTitle"
                  value={seoSettings.metaTitle} 
                  onChange={(e) => setSeoSettings({ ...seoSettings, metaTitle: e.target.value })}
                  placeholder={`${name} | Shop the Best Products`}
                  maxLength={70}
                  className="h-11"
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="metaDesc">Meta Description</Label>
                  <span className={`text-xs ${(seoSettings.metaDescription?.length || 0) > 160 ? 'text-destructive' : 'text-muted-foreground'}`}>
                    {seoSettings.metaDescription?.length || 0}/160
                  </span>
                </div>
                <Textarea 
                  id="metaDesc"
                  value={seoSettings.metaDescription} 
                  onChange={(e) => setSeoSettings({ ...seoSettings, metaDescription: e.target.value })}
                  placeholder="Discover amazing products at great prices..."
                  rows={3}
                  maxLength={200}
                  className="resize-none"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="keywords">Keywords</Label>
                <Input 
                  id="keywords"
                  value={seoSettings.keywords} 
                  onChange={(e) => setSeoSettings({ ...seoSettings, keywords: e.target.value })}
                  placeholder="online shopping, products, fashion, electronics..."
                  className="h-11"
                />
                <p className="text-xs text-muted-foreground">Comma-separated keywords for search engines</p>
              </div>
              
              {/* SEO Preview */}
              <div className="p-4 bg-muted/50 rounded-lg border space-y-2">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Search Preview</p>
                <div>
                  <p className="text-primary text-lg hover:underline cursor-pointer truncate">
                    {seoSettings.metaTitle || name || 'Your Store Name'}
                  </p>
                  <p className="text-sm text-green-600 truncate">{storeUrl}</p>
                  <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                    {seoSettings.metaDescription || description || 'Add a meta description to preview how your store appears in search results.'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Footer Tab */}
        <TabsContent value="footer" className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Quick Links */}
            <Card>
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">Quick Links</CardTitle>
                    <CardDescription>Navigation links in footer</CardDescription>
                  </div>
                  <Badge variant="outline">{quickLinks.length} links</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {quickLinks.map((link, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Input
                      placeholder="Label"
                      value={link.label}
                      onChange={(e) => updateLink('quick', index, 'label', e.target.value)}
                      className="flex-1"
                    />
                    <Input
                      placeholder="/url"
                      value={link.url}
                      onChange={(e) => updateLink('quick', index, 'url', e.target.value)}
                      className="flex-1 font-mono text-sm"
                    />
                    <Button 
                      variant="ghost" 
                      size="icon"
                      onClick={() => removeLink('quick', index)}
                      className="shrink-0 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <Button variant="outline" onClick={() => addLink('quick')} className="w-full mt-2">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Link
                </Button>
              </CardContent>
            </Card>

            {/* Support Links */}
            <Card>
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">Support Links</CardTitle>
                    <CardDescription>Help & info pages</CardDescription>
                  </div>
                  <Badge variant="outline">{supportLinks.length} links</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {supportLinks.map((link, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Input
                      placeholder="Label"
                      value={link.label}
                      onChange={(e) => updateLink('support', index, 'label', e.target.value)}
                      className="flex-1"
                    />
                    <Input
                      placeholder="/url"
                      value={link.url}
                      onChange={(e) => updateLink('support', index, 'url', e.target.value)}
                      className="flex-1 font-mono text-sm"
                    />
                    <Button 
                      variant="ghost" 
                      size="icon"
                      onClick={() => removeLink('support', index)}
                      className="shrink-0 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <Button variant="outline" onClick={() => addLink('support')} className="w-full mt-2">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Link
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Contact Tab */}
        <TabsContent value="contact" className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Contact Info */}
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Phone className="h-5 w-5 text-muted-foreground" />
                  Contact Information
                </CardTitle>
                <CardDescription>How customers can reach you</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    Email Address
                  </Label>
                  <Input 
                    type="email"
                    value={contactInfo.email} 
                    onChange={(e) => setContactInfo({ ...contactInfo, email: e.target.value })}
                    placeholder="support@yourstore.com"
                    className="h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    Phone Number
                  </Label>
                  <Input 
                    type="tel"
                    value={contactInfo.phone} 
                    onChange={(e) => setContactInfo({ ...contactInfo, phone: e.target.value })}
                    placeholder="+1 (555) 123-4567"
                    className="h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <MessageCircle className="h-4 w-4 text-muted-foreground" />
                    WhatsApp
                  </Label>
                  <Input 
                    type="tel"
                    value={contactInfo.whatsapp} 
                    onChange={(e) => setContactInfo({ ...contactInfo, whatsapp: e.target.value })}
                    placeholder="+1 (555) 123-4567"
                    className="h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    Business Address
                  </Label>
                  <Textarea 
                    value={contactInfo.address} 
                    onChange={(e) => setContactInfo({ ...contactInfo, address: e.target.value })}
                    placeholder="123 Main Street, City, Country"
                    rows={2}
                    className="resize-none"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Social Links */}
            <Card>
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Share2 className="h-5 w-5 text-muted-foreground" />
                      Social Media
                    </CardTitle>
                    <CardDescription>Connect your social profiles</CardDescription>
                  </div>
                  <Badge variant="outline">{socialCount} connected</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Facebook className="h-4 w-4 text-muted-foreground" />
                    Facebook
                  </Label>
                  <Input 
                    value={socialLinks.facebook} 
                    onChange={(e) => setSocialLinks({ ...socialLinks, facebook: e.target.value })}
                    placeholder="https://facebook.com/yourpage"
                    className="h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Instagram className="h-4 w-4 text-muted-foreground" />
                    Instagram
                  </Label>
                  <Input 
                    value={socialLinks.instagram} 
                    onChange={(e) => setSocialLinks({ ...socialLinks, instagram: e.target.value })}
                    placeholder="https://instagram.com/yourpage"
                    className="h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Twitter className="h-4 w-4 text-muted-foreground" />
                    Twitter / X
                  </Label>
                  <Input 
                    value={socialLinks.twitter} 
                    onChange={(e) => setSocialLinks({ ...socialLinks, twitter: e.target.value })}
                    placeholder="https://twitter.com/yourpage"
                    className="h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Youtube className="h-4 w-4 text-muted-foreground" />
                    YouTube
                  </Label>
                  <Input 
                    value={socialLinks.youtube} 
                    onChange={(e) => setSocialLinks({ ...socialLinks, youtube: e.target.value })}
                    placeholder="https://youtube.com/@yourchannel"
                    className="h-11"
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}