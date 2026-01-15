import { useState, useEffect, useCallback } from 'react';
import { useStore } from '@/hooks/useStore';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { 
  Palette, Type, Layout, ShoppingBag, 
  LayoutGrid, Save, Loader2, Eye, RotateCcw, 
  Sparkles, Monitor, Smartphone, Check,
  Image, Grid3X3, Menu, Star, Settings2,
  Layers, ShoppingCart, LayoutList, ToggleLeft
} from 'lucide-react';
import { 
  MerchantThemeConfig, 
  ThemeLayoutId, 
  themeLayouts, 
  getDefaultMerchantThemeConfig,
  applyMerchantTheme 
} from '@/lib/themeConfig';
import { cn } from '@/lib/utils';

// Color input with preview
function ColorInput({ 
  label, 
  value, 
  onChange, 
  description 
}: { 
  label: string; 
  value: string; 
  onChange: (value: string) => void;
  description?: string;
}) {
  const hslToHex = (hsl: string): string => {
    const match = hsl.match(/(\d+)\s+(\d+)%?\s+(\d+)%?/);
    if (!match) return '#000000';
    const h = parseInt(match[1]) / 360;
    const s = parseInt(match[2]) / 100;
    const l = parseInt(match[3]) / 100;
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };
    let r, g, b;
    if (s === 0) { r = g = b = l; } 
    else {
      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;
      r = hue2rgb(p, q, h + 1/3);
      g = hue2rgb(p, q, h);
      b = hue2rgb(p, q, h - 1/3);
    }
    const toHex = (c: number) => Math.round(c * 255).toString(16).padStart(2, '0');
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  };

  const hexToHsl = (hex: string): string => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    if (!result) return '0 0% 0%';
    let r = parseInt(result[1], 16) / 255;
    let g = parseInt(result[2], 16) / 255;
    let b = parseInt(result[3], 16) / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
        case g: h = ((b - r) / d + 2) / 6; break;
        case b: h = ((r - g) / d + 4) / 6; break;
      }
    }
    return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
  };

  return (
    <div className="space-y-2">
      <Label className="text-xs font-medium">{label}</Label>
      <div className="flex gap-2">
        <div className="relative">
          <input
            type="color"
            value={hslToHex(value)}
            onChange={(e) => onChange(hexToHsl(e.target.value))}
            className="h-9 w-12 rounded-md border border-input cursor-pointer"
          />
        </div>
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="0 0% 0%"
          className="h-9 font-mono text-xs flex-1"
        />
      </div>
      {description && <p className="text-[10px] text-muted-foreground">{description}</p>}
    </div>
  );
}

// Theme preset card
// Theme industry mapping
const themeIndustryMap: Record<ThemeLayoutId, { icon: string; industry: string }> = {
  blakely: { icon: '👗', industry: 'Fashion' },
  techgrid: { icon: '💻', industry: 'Electronics' },
  luxe: { icon: '💄', industry: 'Beauty' },
  organic: { icon: '🥬', industry: 'Food & Grocery' },
  nordic: { icon: '🏠', industry: 'Home & Furniture' },
  wellness: { icon: '🧘', industry: 'Health & Wellness' },
  playful: { icon: '🧸', industry: 'Kids & Toys' },
};

function ThemePresetCard({
  layoutId,
  name,
  isSelected,
  onSelect,
}: {
  layoutId: ThemeLayoutId;
  name: string;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const layout = themeLayouts[layoutId];
  const industryInfo = themeIndustryMap[layoutId];
  
  return (
    <button
      onClick={onSelect}
      className={cn(
        'relative p-4 rounded-xl border-2 transition-all text-left w-full group hover:shadow-md',
        isSelected 
          ? 'border-primary bg-primary/5 ring-2 ring-primary/20 shadow-md' 
          : 'border-border hover:border-primary/50'
      )}
    >
      {isSelected && (
        <div className="absolute top-2 right-2 h-6 w-6 bg-primary rounded-full flex items-center justify-center">
          <Check className="h-4 w-4 text-primary-foreground" />
        </div>
      )}
      
      {/* Industry Badge */}
      <div className="flex items-center gap-2 mb-3">
        <span className="text-2xl">{industryInfo.icon}</span>
        <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
          {industryInfo.industry}
        </span>
      </div>
      
      {/* Theme Name */}
      <h4 className="font-semibold text-base mb-1">{name}</h4>
      
      {/* Color Palette */}
      <div className="flex gap-1.5 mb-2">
        <div className="h-5 w-5 rounded-full border shadow-sm" style={{ backgroundColor: `hsl(${layout.colors?.primary || '0 0% 50%'})` }} title="Primary" />
        <div className="h-5 w-5 rounded-full border shadow-sm" style={{ backgroundColor: `hsl(${layout.colors?.accent || '0 0% 60%'})` }} title="Accent" />
        <div className="h-5 w-5 rounded-full border shadow-sm" style={{ backgroundColor: `hsl(${layout.colors?.secondary || '0 0% 90%'})` }} title="Secondary" />
        <div className="h-5 w-5 rounded-full border shadow-sm" style={{ backgroundColor: `hsl(${layout.colors?.background || '0 0% 100%'})` }} title="Background" />
      </div>
      
      {/* Typography Info */}
      <p className="text-xs text-muted-foreground">
        <span className="font-medium">{layout.typography?.displayFont}</span> / {layout.typography?.bodyFont}
      </p>
    </button>
  );
}

// Preview Frame Component
function PreviewFrame({ config, storeSlug, viewMode }: { config: MerchantThemeConfig; storeSlug: string; viewMode: 'desktop' | 'mobile' }) {
  return (
    <div className={cn('bg-muted rounded-lg overflow-hidden border shadow-inner transition-all duration-300', viewMode === 'mobile' ? 'w-[375px] mx-auto' : 'w-full')}>
      <div className="bg-background border-b px-3 py-2 flex items-center gap-2">
        <div className="flex gap-1.5">
          <div className="h-3 w-3 rounded-full bg-destructive/60" />
          <div className="h-3 w-3 rounded-full bg-yellow-500/60" />
          <div className="h-3 w-3 rounded-full bg-green-500/60" />
        </div>
        <div className="flex-1 mx-4">
          <div className="bg-muted rounded-full px-3 py-1 text-xs text-muted-foreground text-center">yourstore.ecomets.com</div>
        </div>
      </div>
      <div 
        className="h-[500px] overflow-auto"
        style={{
          '--primary': config.colors.primary,
          '--primary-foreground': config.colors.primaryForeground,
          '--background': config.colors.background,
          '--foreground': config.colors.foreground,
          '--card': config.colors.card,
          '--muted': config.colors.muted,
          '--accent': config.colors.accent,
          '--border': config.colors.border,
          fontFamily: `"${config.typography.bodyFont}", sans-serif`,
        } as React.CSSProperties}
      >
        {/* Mini Header */}
        <div className="px-4 py-3 flex items-center justify-between border-b" style={{ backgroundColor: `hsl(${config.colors.background})`, borderColor: `hsl(${config.colors.border})` }}>
          <div className="flex items-center gap-4">
            <Menu className="h-4 w-4" style={{ color: `hsl(${config.colors.foreground})` }} />
            <span className="font-semibold text-sm" style={{ fontFamily: `"${config.typography.displayFont}", serif`, color: `hsl(${config.colors.foreground})` }}>Your Store</span>
          </div>
          <div className="flex items-center gap-3">
            <ShoppingBag className="h-4 w-4" style={{ color: `hsl(${config.colors.foreground})` }} />
          </div>
        </div>
        {/* Mini Hero */}
        <div className="relative h-48 flex items-center justify-center" style={{ backgroundColor: `hsl(${config.colors.primary})` }}>
          <div className="text-center px-4">
            <h1 className="text-2xl font-semibold mb-2" style={{ fontFamily: `"${config.typography.displayFont}", serif`, color: `hsl(${config.colors.primaryForeground})` }}>New Collection</h1>
            <button className="px-4 py-2 text-xs font-medium rounded" style={{ backgroundColor: `hsl(${config.colors.background})`, color: `hsl(${config.colors.foreground})`, borderRadius: config.layout.borderRadius === 'none' ? '0' : config.layout.borderRadius === 'full' ? '9999px' : '0.375rem' }}>Shop Now</button>
          </div>
        </div>
        {/* Mini Product Grid */}
        <div className="p-4" style={{ backgroundColor: `hsl(${config.colors.background})` }}>
          <h2 className="text-lg font-medium mb-4" style={{ fontFamily: `"${config.typography.displayFont}", serif`, color: `hsl(${config.colors.foreground})` }}>Featured Products</h2>
          <div className="grid grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="rounded-lg overflow-hidden" style={{ backgroundColor: `hsl(${config.colors.card})`, borderRadius: config.layout.borderRadius === 'none' ? '0' : config.layout.borderRadius === 'small' ? '0.25rem' : '0.5rem' }}>
                <div className="aspect-square" style={{ backgroundColor: `hsl(${config.colors.muted})` }} />
                <div className="p-2">
                  <div className="h-2 rounded mb-1" style={{ backgroundColor: `hsl(${config.colors.muted})`, width: '70%' }} />
                  <div className="h-2 rounded" style={{ backgroundColor: `hsl(${config.colors.primary})`, width: '40%' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ThemeCustomizer() {
  const { store, setStore } = useStore();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const [viewMode, setViewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [activeTab, setActiveTab] = useState('presets');
  
  const [themeConfig, setThemeConfig] = useState<MerchantThemeConfig>(() => {
    const savedTheme = (store?.settings as any)?.themeConfig;
    if (savedTheme) return savedTheme;
    return getDefaultMerchantThemeConfig('blakely');
  });

  const updateConfig = useCallback((path: string, value: any) => {
    setThemeConfig(prev => {
      const keys = path.split('.');
      const newConfig = { ...prev };
      let current: any = newConfig;
      for (let i = 0; i < keys.length - 1; i++) {
        current[keys[i]] = { ...current[keys[i]] };
        current = current[keys[i]];
      }
      current[keys[keys.length - 1]] = value;
      return newConfig;
    });
  }, []);

  const applyPreset = (layoutId: ThemeLayoutId) => {
    const newConfig = getDefaultMerchantThemeConfig(layoutId);
    setThemeConfig(newConfig);
    toast({ title: `Applied ${newConfig.name} theme` });
  };

  const resetToDefault = () => {
    setThemeConfig(getDefaultMerchantThemeConfig('blakely'));
    toast({ title: 'Reset to default theme' });
  };

  const handleSave = async () => {
    if (!store) return;
    setSaving(true);
    const existingSettings = (store.settings as Record<string, unknown>) || {};
    const newSettings = { ...existingSettings, themeConfig };
    const { error, data } = await supabase
      .from('stores')
      .update({ settings: newSettings as never })
      .eq('id', store.id)
      .select()
      .single();
    if (error) {
      toast({ title: 'Error', description: 'Failed to save theme', variant: 'destructive' });
    } else {
      toast({ title: 'Theme saved successfully!' });
      if (data) setStore(data as typeof store);
    }
    setSaving(false);
  };

  useEffect(() => { applyMerchantTheme(themeConfig, false); }, [themeConfig]);

  if (!store) return <div className="flex items-center justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b">
        <div className="flex items-center justify-between px-6 py-4">
          <div>
            <h1 className="text-2xl font-bold">Theme Customizer</h1>
            <p className="text-sm text-muted-foreground">Customize your store's look and feel</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center bg-muted rounded-lg p-1">
              <button onClick={() => setViewMode('desktop')} className={cn('p-2 rounded-md transition-colors', viewMode === 'desktop' ? 'bg-background shadow-sm' : 'hover:bg-background/50')}>
                <Monitor className="h-4 w-4" />
              </button>
              <button onClick={() => setViewMode('mobile')} className={cn('p-2 rounded-md transition-colors', viewMode === 'mobile' ? 'bg-background shadow-sm' : 'hover:bg-background/50')}>
                <Smartphone className="h-4 w-4" />
              </button>
            </div>
            <Button variant="outline" onClick={resetToDefault}><RotateCcw className="h-4 w-4 mr-2" />Reset</Button>
            <Button variant="outline" onClick={() => window.open(`/store/${store.slug}`, '_blank')}><Eye className="h-4 w-4 mr-2" />Preview</Button>
            <Button onClick={handleSave} disabled={saving}>{saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}Save Theme</Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex">
        {/* Left Panel - Settings */}
        <div className="w-[420px] border-r bg-muted/30 min-h-[calc(100vh-73px)]">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full">
            <div className="border-b px-2 overflow-x-auto">
              <TabsList className="w-full justify-start h-12 bg-transparent p-0 gap-1">
                <TabsTrigger value="presets" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-3 text-xs">
                  <Sparkles className="h-3.5 w-3.5 mr-1.5" />Presets
                </TabsTrigger>
                <TabsTrigger value="colors" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-3 text-xs">
                  <Palette className="h-3.5 w-3.5 mr-1.5" />Colors
                </TabsTrigger>
                <TabsTrigger value="typography" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-3 text-xs">
                  <Type className="h-3.5 w-3.5 mr-1.5" />Type
                </TabsTrigger>
                <TabsTrigger value="header" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-3 text-xs">
                  <Menu className="h-3.5 w-3.5 mr-1.5" />Header
                </TabsTrigger>
                <TabsTrigger value="hero" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-3 text-xs">
                  <Image className="h-3.5 w-3.5 mr-1.5" />Hero
                </TabsTrigger>
                <TabsTrigger value="products" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-3 text-xs">
                  <Grid3X3 className="h-3.5 w-3.5 mr-1.5" />Products
                </TabsTrigger>
                <TabsTrigger value="collection" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-3 text-xs">
                  <LayoutList className="h-3.5 w-3.5 mr-1.5" />Collection
                </TabsTrigger>
                <TabsTrigger value="footer" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-3 text-xs">
                  <Layers className="h-3.5 w-3.5 mr-1.5" />Footer
                </TabsTrigger>
                <TabsTrigger value="features" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-3 text-xs">
                  <ToggleLeft className="h-3.5 w-3.5 mr-1.5" />Features
                </TabsTrigger>
              </TabsList>
            </div>

            <ScrollArea className="h-[calc(100vh-145px)]">
              {/* Presets Tab */}
              <TabsContent value="presets" className="p-4 space-y-4 mt-0">
                <div>
                  <h3 className="font-semibold mb-1">Theme Presets</h3>
                  <p className="text-xs text-muted-foreground mb-4">Start with a professionally designed theme</p>
                  <div className="grid gap-3">
                    {(Object.keys(themeLayouts) as ThemeLayoutId[]).map((layoutId) => (
                      <ThemePresetCard key={layoutId} layoutId={layoutId} name={themeLayouts[layoutId].name || layoutId} isSelected={themeConfig.layoutId === layoutId} onSelect={() => applyPreset(layoutId)} />
                    ))}
                  </div>
                </div>
              </TabsContent>

              {/* Colors Tab */}
              <TabsContent value="colors" className="p-4 space-y-6 mt-0">
                <div>
                  <h3 className="font-semibold mb-1">Brand Colors</h3>
                  <p className="text-xs text-muted-foreground mb-4">Define your store's color palette</p>
                  <div className="space-y-4">
                    <ColorInput label="Primary" value={themeConfig.colors.primary} onChange={(v) => updateConfig('colors.primary', v)} description="Main brand color for buttons and accents" />
                    <ColorInput label="Primary Foreground" value={themeConfig.colors.primaryForeground} onChange={(v) => updateConfig('colors.primaryForeground', v)} description="Text color on primary backgrounds" />
                    <ColorInput label="Accent" value={themeConfig.colors.accent} onChange={(v) => updateConfig('colors.accent', v)} description="Secondary highlight color" />
                  </div>
                </div>
                <Separator />
                <div>
                  <h3 className="font-semibold mb-1">Background Colors</h3>
                  <p className="text-xs text-muted-foreground mb-4">Set your base and surface colors</p>
                  <div className="space-y-4">
                    <ColorInput label="Background" value={themeConfig.colors.background} onChange={(v) => updateConfig('colors.background', v)} />
                    <ColorInput label="Foreground" value={themeConfig.colors.foreground} onChange={(v) => updateConfig('colors.foreground', v)} />
                    <ColorInput label="Card" value={themeConfig.colors.card} onChange={(v) => updateConfig('colors.card', v)} />
                    <ColorInput label="Muted" value={themeConfig.colors.muted} onChange={(v) => updateConfig('colors.muted', v)} />
                    <ColorInput label="Border" value={themeConfig.colors.border} onChange={(v) => updateConfig('colors.border', v)} />
                  </div>
                </div>
              </TabsContent>

              {/* Typography Tab */}
              <TabsContent value="typography" className="p-4 space-y-6 mt-0">
                <div>
                  <h3 className="font-semibold mb-1">Fonts</h3>
                  <p className="text-xs text-muted-foreground mb-4">Choose your heading and body fonts</p>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-xs font-medium">Display Font</Label>
                      <Select value={themeConfig.typography.displayFont} onValueChange={(v) => updateConfig('typography.displayFont', v)}>
                        <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Playfair Display">Playfair Display</SelectItem>
                          <SelectItem value="Inter">Inter</SelectItem>
                          <SelectItem value="Cormorant Garamond">Cormorant Garamond</SelectItem>
                          <SelectItem value="DM Serif Display">DM Serif Display</SelectItem>
                          <SelectItem value="Libre Baskerville">Libre Baskerville</SelectItem>
                          <SelectItem value="Fraunces">Fraunces</SelectItem>
                          <SelectItem value="Poppins">Poppins</SelectItem>
                          <SelectItem value="Montserrat">Montserrat</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-medium">Body Font</Label>
                      <Select value={themeConfig.typography.bodyFont} onValueChange={(v) => updateConfig('typography.bodyFont', v)}>
                        <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Inter">Inter</SelectItem>
                          <SelectItem value="Jost">Jost</SelectItem>
                          <SelectItem value="DM Sans">DM Sans</SelectItem>
                          <SelectItem value="Outfit">Outfit</SelectItem>
                          <SelectItem value="Nunito Sans">Nunito Sans</SelectItem>
                          <SelectItem value="Poppins">Poppins</SelectItem>
                          <SelectItem value="Karla">Karla</SelectItem>
                          <SelectItem value="Open Sans">Open Sans</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
                <Separator />
                <div>
                  <h3 className="font-semibold mb-1">Text Style</h3>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-xs font-medium">Heading Weight</Label>
                      <Select value={themeConfig.typography.headingWeight} onValueChange={(v) => updateConfig('typography.headingWeight', v)}>
                        <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="300">Light</SelectItem>
                          <SelectItem value="400">Regular</SelectItem>
                          <SelectItem value="500">Medium</SelectItem>
                          <SelectItem value="600">Semibold</SelectItem>
                          <SelectItem value="700">Bold</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-medium">Letter Spacing</Label>
                      <Select value={themeConfig.typography.letterSpacing} onValueChange={(v) => updateConfig('typography.letterSpacing', v)}>
                        <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="tight">Tight</SelectItem>
                          <SelectItem value="normal">Normal</SelectItem>
                          <SelectItem value="wide">Wide</SelectItem>
                          <SelectItem value="extra-wide">Extra Wide</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-medium">Heading Size Scale</Label>
                      <Select value={themeConfig.typography.headingSizeScale} onValueChange={(v) => updateConfig('typography.headingSizeScale', v)}>
                        <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="compact">Compact</SelectItem>
                          <SelectItem value="normal">Normal</SelectItem>
                          <SelectItem value="large">Large</SelectItem>
                          <SelectItem value="display">Display</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* Header Tab */}
              <TabsContent value="header" className="p-4 space-y-6 mt-0">
                <div>
                  <h3 className="font-semibold mb-1">Header Style</h3>
                  <p className="text-xs text-muted-foreground mb-4">Configure your store header</p>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-xs font-medium">Header Layout</Label>
                      <Select value={themeConfig.header.style} onValueChange={(v) => updateConfig('header.style', v)}>
                        <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="minimal">Minimal</SelectItem>
                          <SelectItem value="classic">Classic</SelectItem>
                          <SelectItem value="centered-logo">Centered Logo</SelectItem>
                          <SelectItem value="mega-menu">Mega Menu</SelectItem>
                          <SelectItem value="split">Split</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center justify-between"><Label className="text-xs font-medium">Sticky Header</Label><Switch checked={themeConfig.header.sticky} onCheckedChange={(v) => updateConfig('header.sticky', v)} /></div>
                    <div className="flex items-center justify-between"><Label className="text-xs font-medium">Transparent on Hero</Label><Switch checked={themeConfig.header.transparent} onCheckedChange={(v) => updateConfig('header.transparent', v)} /></div>
                    <div className="flex items-center justify-between"><Label className="text-xs font-medium">Show Search</Label><Switch checked={themeConfig.header.showSearch} onCheckedChange={(v) => updateConfig('header.showSearch', v)} /></div>
                    <div className="flex items-center justify-between"><Label className="text-xs font-medium">Show Wishlist</Label><Switch checked={themeConfig.header.showWishlist} onCheckedChange={(v) => updateConfig('header.showWishlist', v)} /></div>
                    <div className="flex items-center justify-between"><Label className="text-xs font-medium">Show Account</Label><Switch checked={themeConfig.header.showAccount} onCheckedChange={(v) => updateConfig('header.showAccount', v)} /></div>
                  </div>
                </div>
                <Separator />
                <div>
                  <h3 className="font-semibold mb-1">Announcement Bar</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between"><Label className="text-xs font-medium">Show Announcement</Label><Switch checked={themeConfig.header.announcementBar} onCheckedChange={(v) => updateConfig('header.announcementBar', v)} /></div>
                    {themeConfig.header.announcementBar && (
                      <div className="space-y-2">
                        <Label className="text-xs font-medium">Announcement Text</Label>
                        <Input value={themeConfig.header.announcementText} onChange={(e) => updateConfig('header.announcementText', e.target.value)} placeholder="Free shipping on orders over $100" className="h-9" />
                      </div>
                    )}
                  </div>
                </div>
              </TabsContent>

              {/* Hero Tab */}
              <TabsContent value="hero" className="p-4 space-y-6 mt-0">
                <div>
                  <h3 className="font-semibold mb-1">Hero Section</h3>
                  <p className="text-xs text-muted-foreground mb-4">Configure your homepage hero</p>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-xs font-medium">Hero Style</Label>
                      <Select value={themeConfig.hero.style} onValueChange={(v) => updateConfig('hero.style', v)}>
                        <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="full-width">Full Width</SelectItem>
                          <SelectItem value="split">Split (Image + Content)</SelectItem>
                          <SelectItem value="video">Video Background</SelectItem>
                          <SelectItem value="slideshow">Slideshow</SelectItem>
                          <SelectItem value="minimal">Minimal</SelectItem>
                          <SelectItem value="parallax">Parallax</SelectItem>
                          <SelectItem value="kenburns">Ken Burns Effect</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-medium">Hero Height</Label>
                      <Select value={themeConfig.hero.height} onValueChange={(v) => updateConfig('hero.height', v)}>
                        <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="small">Small (40vh)</SelectItem>
                          <SelectItem value="medium">Medium (60vh)</SelectItem>
                          <SelectItem value="large">Large (80vh)</SelectItem>
                          <SelectItem value="full">Full Screen</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-medium">Content Position</Label>
                      <Select value={themeConfig.hero.contentPosition} onValueChange={(v) => updateConfig('hero.contentPosition', v)}>
                        <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="left">Left</SelectItem>
                          <SelectItem value="center">Center</SelectItem>
                          <SelectItem value="right">Right</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-medium">Overlay Opacity ({themeConfig.hero.overlayOpacity}%)</Label>
                      <input type="range" min="0" max="100" value={themeConfig.hero.overlayOpacity} onChange={(e) => updateConfig('hero.overlayOpacity', parseInt(e.target.value))} className="w-full" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-medium">Animation Type</Label>
                      <Select value={themeConfig.hero.animationType} onValueChange={(v) => updateConfig('hero.animationType', v)}>
                        <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="fade">Fade</SelectItem>
                          <SelectItem value="slide">Slide</SelectItem>
                          <SelectItem value="zoom">Zoom</SelectItem>
                          <SelectItem value="none">None</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* Products Tab */}
              <TabsContent value="products" className="p-4 space-y-6 mt-0">
                <div>
                  <h3 className="font-semibold mb-1">Product Cards</h3>
                  <p className="text-xs text-muted-foreground mb-4">Configure how products are displayed</p>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-xs font-medium">Card Style</Label>
                      <Select value={themeConfig.productCard.style} onValueChange={(v) => updateConfig('productCard.style', v)}>
                        <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="minimal">Minimal</SelectItem>
                          <SelectItem value="detailed">Detailed</SelectItem>
                          <SelectItem value="editorial">Editorial</SelectItem>
                          <SelectItem value="overlay">Overlay</SelectItem>
                          <SelectItem value="compact">Compact</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-medium">Image Ratio</Label>
                      <Select value={themeConfig.productCard.imageRatio} onValueChange={(v) => updateConfig('productCard.imageRatio', v)}>
                        <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1:1">Square (1:1)</SelectItem>
                          <SelectItem value="3:4">Portrait (3:4)</SelectItem>
                          <SelectItem value="4:5">Portrait Tall (4:5)</SelectItem>
                          <SelectItem value="2:3">Portrait (2:3)</SelectItem>
                          <SelectItem value="16:9">Landscape (16:9)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-medium">Hover Effect</Label>
                      <Select value={themeConfig.productCard.hoverEffect} onValueChange={(v) => updateConfig('productCard.hoverEffect', v)}>
                        <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="zoom">Zoom</SelectItem>
                          <SelectItem value="swap">Image Swap</SelectItem>
                          <SelectItem value="fade">Fade</SelectItem>
                          <SelectItem value="overlay">Overlay</SelectItem>
                          <SelectItem value="lift">Lift</SelectItem>
                          <SelectItem value="none">None</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
                <Separator />
                <div>
                  <h3 className="font-semibold mb-1">Card Elements</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between"><Label className="text-xs font-medium">Show Quick View</Label><Switch checked={themeConfig.productCard.showQuickView} onCheckedChange={(v) => updateConfig('productCard.showQuickView', v)} /></div>
                    <div className="flex items-center justify-between"><Label className="text-xs font-medium">Show Wishlist</Label><Switch checked={themeConfig.productCard.showWishlist} onCheckedChange={(v) => updateConfig('productCard.showWishlist', v)} /></div>
                    <div className="flex items-center justify-between"><Label className="text-xs font-medium">Show Rating</Label><Switch checked={themeConfig.productCard.showRating} onCheckedChange={(v) => updateConfig('productCard.showRating', v)} /></div>
                    <div className="flex items-center justify-between"><Label className="text-xs font-medium">Show Color Swatches</Label><Switch checked={themeConfig.productCard.showColorSwatches} onCheckedChange={(v) => updateConfig('productCard.showColorSwatches', v)} /></div>
                    <div className="flex items-center justify-between"><Label className="text-xs font-medium">Show Add to Cart</Label><Switch checked={themeConfig.productCard.showAddToCart} onCheckedChange={(v) => updateConfig('productCard.showAddToCart', v)} /></div>
                    <div className="flex items-center justify-between"><Label className="text-xs font-medium">Show Compare</Label><Switch checked={themeConfig.productCard.showCompare} onCheckedChange={(v) => updateConfig('productCard.showCompare', v)} /></div>
                  </div>
                </div>
                <Separator />
                <div>
                  <h3 className="font-semibold mb-1">Product Page</h3>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-xs font-medium">Gallery Style</Label>
                      <Select value={themeConfig.productPage.galleryStyle} onValueChange={(v) => updateConfig('productPage.galleryStyle', v)}>
                        <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="vertical-thumbnails">Vertical Thumbnails</SelectItem>
                          <SelectItem value="horizontal-thumbnails">Horizontal Thumbnails</SelectItem>
                          <SelectItem value="dots">Dots Navigation</SelectItem>
                          <SelectItem value="slider">Slider</SelectItem>
                          <SelectItem value="grid">Grid</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center justify-between"><Label className="text-xs font-medium">Sticky Add to Cart</Label><Switch checked={themeConfig.productPage.stickyAddToCart} onCheckedChange={(v) => updateConfig('productPage.stickyAddToCart', v)} /></div>
                    <div className="flex items-center justify-between"><Label className="text-xs font-medium">Image Zoom</Label><Switch checked={themeConfig.productPage.imageZoom} onCheckedChange={(v) => updateConfig('productPage.imageZoom', v)} /></div>
                    <div className="flex items-center justify-between"><Label className="text-xs font-medium">Show Reviews</Label><Switch checked={themeConfig.productPage.showReviews} onCheckedChange={(v) => updateConfig('productPage.showReviews', v)} /></div>
                    <div className="flex items-center justify-between"><Label className="text-xs font-medium">Show Related Products</Label><Switch checked={themeConfig.productPage.showRelatedProducts} onCheckedChange={(v) => updateConfig('productPage.showRelatedProducts', v)} /></div>
                  </div>
                </div>
              </TabsContent>

              {/* Collection Tab */}
              <TabsContent value="collection" className="p-4 space-y-6 mt-0">
                <div>
                  <h3 className="font-semibold mb-1">Collection Pages</h3>
                  <p className="text-xs text-muted-foreground mb-4">Configure category and collection layouts</p>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-xs font-medium">Grid Columns</Label>
                      <Select value={String(themeConfig.collection.gridColumns)} onValueChange={(v) => updateConfig('collection.gridColumns', parseInt(v))}>
                        <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="2">2 Columns</SelectItem>
                          <SelectItem value="3">3 Columns</SelectItem>
                          <SelectItem value="4">4 Columns</SelectItem>
                          <SelectItem value="5">5 Columns</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-medium">Grid Gap</Label>
                      <Select value={themeConfig.collection.gridGap} onValueChange={(v) => updateConfig('collection.gridGap', v)}>
                        <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="tight">Tight</SelectItem>
                          <SelectItem value="normal">Normal</SelectItem>
                          <SelectItem value="wide">Wide</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-medium">Filter Position</Label>
                      <Select value={themeConfig.collection.filterPosition} onValueChange={(v) => updateConfig('collection.filterPosition', v)}>
                        <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="sidebar">Sidebar</SelectItem>
                          <SelectItem value="drawer">Drawer</SelectItem>
                          <SelectItem value="top-bar">Top Bar</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-medium">Pagination Style</Label>
                      <Select value={themeConfig.collection.pagination} onValueChange={(v) => updateConfig('collection.pagination', v)}>
                        <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="numbered">Numbered Pages</SelectItem>
                          <SelectItem value="load-more">Load More Button</SelectItem>
                          <SelectItem value="infinite">Infinite Scroll</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center justify-between"><Label className="text-xs font-medium">Show Product Count</Label><Switch checked={themeConfig.collection.showProductCount} onCheckedChange={(v) => updateConfig('collection.showProductCount', v)} /></div>
                    <div className="flex items-center justify-between"><Label className="text-xs font-medium">Quick View</Label><Switch checked={themeConfig.collection.quickView} onCheckedChange={(v) => updateConfig('collection.quickView', v)} /></div>
                  </div>
                </div>
              </TabsContent>

              {/* Footer Tab */}
              <TabsContent value="footer" className="p-4 space-y-6 mt-0">
                <div>
                  <h3 className="font-semibold mb-1">Footer Style</h3>
                  <p className="text-xs text-muted-foreground mb-4">Configure your store footer</p>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-xs font-medium">Footer Layout</Label>
                      <Select value={themeConfig.footer.style} onValueChange={(v) => updateConfig('footer.style', v)}>
                        <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="minimal">Minimal</SelectItem>
                          <SelectItem value="standard">Standard</SelectItem>
                          <SelectItem value="mega">Mega Footer</SelectItem>
                          <SelectItem value="centered">Centered</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-medium">Columns</Label>
                      <Select value={String(themeConfig.footer.columns)} onValueChange={(v) => updateConfig('footer.columns', parseInt(v))}>
                        <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="2">2 Columns</SelectItem>
                          <SelectItem value="3">3 Columns</SelectItem>
                          <SelectItem value="4">4 Columns</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center justify-between"><Label className="text-xs font-medium">Show Newsletter</Label><Switch checked={themeConfig.footer.showNewsletter} onCheckedChange={(v) => updateConfig('footer.showNewsletter', v)} /></div>
                    <div className="flex items-center justify-between"><Label className="text-xs font-medium">Show Social Links</Label><Switch checked={themeConfig.footer.showSocial} onCheckedChange={(v) => updateConfig('footer.showSocial', v)} /></div>
                    <div className="flex items-center justify-between"><Label className="text-xs font-medium">Show Payment Icons</Label><Switch checked={themeConfig.footer.showPaymentIcons} onCheckedChange={(v) => updateConfig('footer.showPaymentIcons', v)} /></div>
                    <div className="flex items-center justify-between"><Label className="text-xs font-medium">Show Trust Badges</Label><Switch checked={themeConfig.footer.showTrustBadges} onCheckedChange={(v) => updateConfig('footer.showTrustBadges', v)} /></div>
                    <div className="flex items-center justify-between"><Label className="text-xs font-medium">Back to Top Button</Label><Switch checked={themeConfig.footer.showBackToTop} onCheckedChange={(v) => updateConfig('footer.showBackToTop', v)} /></div>
                    <div className="space-y-2">
                      <Label className="text-xs font-medium">Copyright Text</Label>
                      <Input value={themeConfig.footer.copyrightText} onChange={(e) => updateConfig('footer.copyrightText', e.target.value)} className="h-9" />
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* Features Tab */}
              <TabsContent value="features" className="p-4 space-y-6 mt-0">
                <div>
                  <h3 className="font-semibold mb-1">Store Features</h3>
                  <p className="text-xs text-muted-foreground mb-4">Enable or disable store features</p>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between"><Label className="text-xs font-medium">Wishlist</Label><Switch checked={themeConfig.features.wishlist} onCheckedChange={(v) => updateConfig('features.wishlist', v)} /></div>
                    <div className="flex items-center justify-between"><Label className="text-xs font-medium">Compare Products</Label><Switch checked={themeConfig.features.compareProducts} onCheckedChange={(v) => updateConfig('features.compareProducts', v)} /></div>
                    <div className="flex items-center justify-between"><Label className="text-xs font-medium">Quick View</Label><Switch checked={themeConfig.features.quickView} onCheckedChange={(v) => updateConfig('features.quickView', v)} /></div>
                    <div className="flex items-center justify-between"><Label className="text-xs font-medium">Recently Viewed</Label><Switch checked={themeConfig.features.recentlyViewed} onCheckedChange={(v) => updateConfig('features.recentlyViewed', v)} /></div>
                    <div className="flex items-center justify-between"><Label className="text-xs font-medium">Size Guide</Label><Switch checked={themeConfig.features.sizeGuide} onCheckedChange={(v) => updateConfig('features.sizeGuide', v)} /></div>
                    <div className="flex items-center justify-between"><Label className="text-xs font-medium">Trust Badges</Label><Switch checked={themeConfig.features.trustBadges} onCheckedChange={(v) => updateConfig('features.trustBadges', v)} /></div>
                    <div className="flex items-center justify-between"><Label className="text-xs font-medium">Stock Alerts</Label><Switch checked={themeConfig.features.stockAlerts} onCheckedChange={(v) => updateConfig('features.stockAlerts', v)} /></div>
                    <div className="flex items-center justify-between"><Label className="text-xs font-medium">Back in Stock Notify</Label><Switch checked={themeConfig.features.backInStockNotify} onCheckedChange={(v) => updateConfig('features.backInStockNotify', v)} /></div>
                  </div>
                </div>
                <Separator />
                <div>
                  <h3 className="font-semibold mb-1">Global Settings</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between"><Label className="text-xs font-medium">Dark Mode Toggle</Label><Switch checked={themeConfig.features.darkModeToggle} onCheckedChange={(v) => updateConfig('features.darkModeToggle', v)} /></div>
                    <div className="flex items-center justify-between"><Label className="text-xs font-medium">Currency Selector</Label><Switch checked={themeConfig.features.currencySelector} onCheckedChange={(v) => updateConfig('features.currencySelector', v)} /></div>
                    <div className="flex items-center justify-between"><Label className="text-xs font-medium">Language Selector</Label><Switch checked={themeConfig.features.languageSelector} onCheckedChange={(v) => updateConfig('features.languageSelector', v)} /></div>
                  </div>
                </div>
                <Separator />
                <div>
                  <h3 className="font-semibold mb-1">Layout Settings</h3>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-xs font-medium">Container Width</Label>
                      <Select value={themeConfig.layout.containerWidth} onValueChange={(v) => updateConfig('layout.containerWidth', v)}>
                        <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="narrow">Narrow</SelectItem>
                          <SelectItem value="standard">Standard</SelectItem>
                          <SelectItem value="wide">Wide</SelectItem>
                          <SelectItem value="full">Full Width</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-medium">Section Spacing</Label>
                      <Select value={themeConfig.layout.sectionSpacing} onValueChange={(v) => updateConfig('layout.sectionSpacing', v)}>
                        <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="compact">Compact</SelectItem>
                          <SelectItem value="normal">Normal</SelectItem>
                          <SelectItem value="spacious">Spacious</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-medium">Border Radius</Label>
                      <Select value={themeConfig.layout.borderRadius} onValueChange={(v) => updateConfig('layout.borderRadius', v)}>
                        <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">None (Sharp)</SelectItem>
                          <SelectItem value="small">Small</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="large">Large</SelectItem>
                          <SelectItem value="full">Full (Pill)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center justify-between"><Label className="text-xs font-medium">Enable Animations</Label><Switch checked={themeConfig.layout.animationsEnabled} onCheckedChange={(v) => updateConfig('layout.animationsEnabled', v)} /></div>
                  </div>
                </div>
              </TabsContent>
            </ScrollArea>
          </Tabs>
        </div>

        {/* Right Panel - Preview */}
        <div className="flex-1 p-6 bg-muted/20">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold">Live Preview</h3>
            <span className="text-xs text-muted-foreground">Changes are previewed in real-time</span>
          </div>
          <PreviewFrame config={themeConfig} storeSlug={store.slug} viewMode={viewMode} />
        </div>
      </div>
    </div>
  );
}
