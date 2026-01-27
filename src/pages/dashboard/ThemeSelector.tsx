// Theme Selector for Merchants - Full Preview & PageBuilder Integration
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { allThemes, ThemeConfig, getThemeOrDefault, applyTheme } from '@/themes';
import { getDemoContent } from '@/lib/demoContent';
import { useStore } from '@/hooks/useStore';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { 
  Check, ArrowLeft, ExternalLink, Eye, Palette, 
  Smartphone, Monitor, Tablet, Settings, Sparkles
} from 'lucide-react';
import { cn } from '@/lib/utils';

type PreviewDevice = 'desktop' | 'tablet' | 'mobile';

export default function ThemeSelector() {
  const navigate = useNavigate();
  const { store, refetchStore } = useStore();
  const { toast } = useToast();
  const [selectedTheme, setSelectedTheme] = useState<string>(
    (store?.settings as { themeId?: string })?.themeId || 'fashion'
  );
  const [previewTheme, setPreviewTheme] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<PreviewDevice>('desktop');
  const [showPreview, setShowPreview] = useState(false);

  const currentTheme = getThemeOrDefault(previewTheme || selectedTheme);
  const demoContent = getDemoContent(currentTheme.id);

  useEffect(() => {
    if (store?.settings) {
      const themeId = (store.settings as { themeId?: string }).themeId;
      if (themeId) {
        setSelectedTheme(themeId);
      }
    }
  }, [store]);

  const handleApplyTheme = async (themeId: string) => {
    if (!store) return;
    setSaving(true);
    
    const { error } = await supabase
      .from('stores')
      .update({ 
        settings: { 
          ...(store.settings as object || {}), 
          themeId 
        } 
      })
      .eq('id', store.id);

    if (error) {
      toast({ title: 'Error', description: 'Failed to apply theme', variant: 'destructive' });
    } else {
      setSelectedTheme(themeId);
      setPreviewTheme(null);
      toast({ title: 'Theme Applied!', description: 'Your storefront has been updated.' });
      refetchStore();
    }
    setSaving(false);
  };

  const getDeviceWidth = () => {
    switch (previewDevice) {
      case 'mobile': return 'w-[375px]';
      case 'tablet': return 'w-[768px]';
      default: return 'w-full max-w-[1200px]';
    }
  };

  const ThemeCard = ({ theme }: { theme: ThemeConfig }) => {
    const isSelected = selectedTheme === theme.id;
    const isPreview = previewTheme === theme.id;
    const demo = getDemoContent(theme.id);

    return (
      <Card 
        className={cn(
          "cursor-pointer transition-all hover:shadow-xl group overflow-hidden",
          isSelected ? 'ring-2 ring-primary shadow-lg' : '',
          isPreview ? 'ring-2 ring-blue-500' : ''
        )}
      >
        {/* Theme Preview Image */}
        <div className="aspect-[16/10] relative overflow-hidden">
          <img 
            src={demo.hero.image} 
            alt={theme.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          
          {/* Theme Color Preview */}
          <div className="absolute bottom-3 left-3 flex gap-1">
            <div 
              className="w-6 h-6 rounded-full border-2 border-white shadow"
              style={{ backgroundColor: `hsl(${theme.colors.primary})` }}
            />
            <div 
              className="w-6 h-6 rounded-full border-2 border-white shadow"
              style={{ backgroundColor: `hsl(${theme.colors.secondary})` }}
            />
            <div 
              className="w-6 h-6 rounded-full border-2 border-white shadow"
              style={{ backgroundColor: `hsl(${theme.colors.accent})` }}
            />
          </div>

          {/* Status Badges */}
          <div className="absolute top-3 right-3 flex gap-2">
            {isSelected && (
              <Badge className="bg-primary text-primary-foreground">
                <Check className="h-3 w-3 mr-1" /> Active
              </Badge>
            )}
          </div>

          {/* Hover Actions */}
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
            <Button 
              size="sm" 
              variant="secondary"
              onClick={(e) => {
                e.stopPropagation();
                setPreviewTheme(theme.id);
                setShowPreview(true);
              }}
            >
              <Eye className="h-4 w-4 mr-1" /> Preview
            </Button>
            <Button 
              size="sm" 
              onClick={(e) => {
                e.stopPropagation();
                handleApplyTheme(theme.id);
              }}
              disabled={saving || isSelected}
            >
              {isSelected ? 'Active' : 'Apply'}
            </Button>
          </div>
        </div>

        <CardContent className="p-4">
          <div className="flex items-start justify-between mb-2">
            <div>
              <h3 className="font-semibold text-lg">{theme.name}</h3>
              <p className="text-sm text-muted-foreground line-clamp-1">{theme.description}</p>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-1 mt-3">
            {theme.inspiration.slice(0, 3).map((site) => (
              <Badge key={site} variant="outline" className="text-xs">
                {site}
              </Badge>
            ))}
          </div>

          {/* Typography Preview */}
          <div className="mt-4 pt-4 border-t text-xs text-muted-foreground">
            <span style={{ fontFamily: theme.typography.displayFont }}>
              Display: {theme.typography.displayFont.split(',')[0]}
            </span>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Header */}
      <div className="bg-background border-b sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate('/dashboard')}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-xl font-bold">Theme Gallery</h1>
              <p className="text-sm text-muted-foreground">Choose a professional theme for your store</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {store && (
              <Button variant="outline" asChild>
                <a href={`/store/${store.slug}`} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  View Live Store
                </a>
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Preview Mode */}
        {showPreview && previewTheme && (
          <div className="mb-8 bg-background rounded-xl border shadow-lg overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b bg-muted/50">
              <div className="flex items-center gap-4">
                <h2 className="font-semibold">Preview: {getThemeOrDefault(previewTheme).name}</h2>
                <div className="flex gap-1 bg-background rounded-lg p-1">
                  <Button 
                    variant={previewDevice === 'desktop' ? 'secondary' : 'ghost'} 
                    size="sm"
                    onClick={() => setPreviewDevice('desktop')}
                  >
                    <Monitor className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant={previewDevice === 'tablet' ? 'secondary' : 'ghost'} 
                    size="sm"
                    onClick={() => setPreviewDevice('tablet')}
                  >
                    <Tablet className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant={previewDevice === 'mobile' ? 'secondary' : 'ghost'} 
                    size="sm"
                    onClick={() => setPreviewDevice('mobile')}
                  >
                    <Smartphone className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button 
                  variant="default" 
                  onClick={() => handleApplyTheme(previewTheme)}
                  disabled={saving || selectedTheme === previewTheme}
                >
                  {selectedTheme === previewTheme ? 'Currently Active' : 'Apply This Theme'}
                </Button>
                <Button variant="ghost" onClick={() => setShowPreview(false)}>
                  Close Preview
                </Button>
              </div>
            </div>
            
            <div className="bg-muted/30 p-6 flex justify-center">
              <div className={cn("bg-background rounded-lg shadow-xl overflow-hidden transition-all", getDeviceWidth())}>
                <iframe 
                  src={`/store/${store?.slug}?preview_theme=${previewTheme}`}
                  className="w-full h-[600px] border-0"
                  title="Theme Preview"
                />
              </div>
            </div>
          </div>
        )}

        {/* Theme Categories */}
        <Tabs defaultValue="all" className="w-full">
          <TabsList className="mb-6">
            <TabsTrigger value="all">All Themes</TabsTrigger>
            <TabsTrigger value="fashion">Fashion</TabsTrigger>
            <TabsTrigger value="cosmetics">Beauty</TabsTrigger>
            <TabsTrigger value="electronics">Electronics</TabsTrigger>
            <TabsTrigger value="food">Food</TabsTrigger>
            <TabsTrigger value="health">Jewelry</TabsTrigger>
            <TabsTrigger value="home">Home</TabsTrigger>
            <TabsTrigger value="toys">Kids</TabsTrigger>
          </TabsList>

          <TabsContent value="all">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {allThemes.map((theme) => (
                <ThemeCard key={theme.id} theme={theme} />
              ))}
            </div>
          </TabsContent>

          {allThemes.map((theme) => (
            <TabsContent key={theme.id} value={theme.id}>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <ThemeCard theme={theme} />
              </div>
            </TabsContent>
          ))}
        </Tabs>

        {/* Help Section */}
        <div className="mt-12 bg-background rounded-xl border p-6">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-primary/10 rounded-lg">
              <Sparkles className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold mb-1">Need Help Choosing?</h3>
              <p className="text-muted-foreground text-sm mb-4">
                Each theme is optimized for specific industries. Fashion themes feature minimal designs with focus on imagery, 
                while Electronics themes prioritize specs and comparisons. Choose based on your business type for the best results.
              </p>
              <Button variant="outline" size="sm">
                <Settings className="h-4 w-4 mr-2" />
                Customize Theme
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
