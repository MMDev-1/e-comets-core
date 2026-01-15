import { useState, useEffect } from 'react';
import { useStore } from '@/hooks/useStore';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Check, Loader2, Eye, ExternalLink, Lock } from 'lucide-react';
import { ThemeId, getThemeConfig } from '@/lib/themes';
import { getDefaultBanner, getThemeDefaults } from '@/lib/themeBanners';
import { useSubscription, ALL_THEMES } from '@/hooks/useSubscription';
import { UpgradePrompt } from './UpgradePrompt';

const themesList = [
  { id: 'cosmetics' as ThemeId, name: 'Cosmetics & Beauty', emoji: '💄', description: 'Luxury pink rose-gold with elegant typography' },
  { id: 'electronics' as ThemeId, name: 'Electronics & Tech', emoji: '📱', description: 'Cyber dark with electric blue neon accents' },
  { id: 'fashion' as ThemeId, name: 'Fashion & Apparel', emoji: '👗', description: 'Minimal monochrome with gold luxury touches' },
  { id: 'food' as ThemeId, name: 'Food & Grocery', emoji: '🥗', description: 'Warm terracotta with appetizing vibes' },
  { id: 'home' as ThemeId, name: 'Home & Garden', emoji: '🏠', description: 'Natural sage green with earthy warmth' },
  { id: 'health' as ThemeId, name: 'Health & Wellness', emoji: '💪', description: 'Serene teal with mindful calm energy' },
  { id: 'toys' as ThemeId, name: 'Toys & Kids', emoji: '🧸', description: 'Playful purple with rainbow energy' },
] as const;

export function ThemeSwitcher() {
  const { store, setStore } = useStore();
  const { toast } = useToast();
  const subscription = useSubscription(store);
  const [saving, setSaving] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState<ThemeId>('fashion');
  const [previewKey, setPreviewKey] = useState(0);

  // Initialize selectedTheme from store when it loads
  useEffect(() => {
    if (store?.theme) {
      setSelectedTheme(store.theme as ThemeId);
    }
  }, [store?.theme]);

  // All themes are now available for all plans
  const isThemeLocked = (themeId: string): boolean => {
    return false; // All themes unlocked
  };

  async function saveTheme() {
    if (!store) return;
    setSaving(true);

    try {
      const { error } = await supabase
        .from('stores')
        .update({ theme: selectedTheme })
        .eq('id', store.id);

      if (error) throw error;

      // Update local store state
      setStore({ ...store, theme: selectedTheme });
      setPreviewKey(prev => prev + 1);
      toast({ title: 'Theme saved', description: `Your storefront theme has been updated to ${themesList.find(t => t.id === selectedTheme)?.name}.` });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to save theme';
      toast({ variant: 'destructive', title: 'Save failed', description: message });
    } finally {
      setSaving(false);
    }
  }

  const themeConfig = getThemeConfig(selectedTheme);
  const themeDefaults = getThemeDefaults(selectedTheme);
  const defaultBanner = getDefaultBanner(selectedTheme);

  const currentTheme = themesList.find(t => t.id === store?.theme);
  const hasChanges = store?.theme !== selectedTheme;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Store Theme</h2>
          <p className="text-muted-foreground">
            Current: <span className="font-medium text-foreground">{currentTheme?.emoji} {currentTheme?.name || 'Not set'}</span>
          </p>
        </div>
        <div className="flex gap-2">
          {store && (
            <Button variant="outline" asChild>
              <a href={`/store/${store.slug}`} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="mr-2 h-4 w-4" />
                Preview Store
              </a>
            </Button>
          )}
          <Button onClick={saveTheme} disabled={saving || !hasChanges}>
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {hasChanges ? 'Save Theme' : 'Saved'}
          </Button>
        </div>
      </div>

      {/* Upgrade notice for Starter plan */}
      {!subscription.limits.allThemes && (
        <UpgradePrompt 
          feature="All 7 Premium Themes" 
          currentPlan={subscription.plan}
          requiredPlan="grow"
          variant="alert"
        />
      )}

      {/* Theme Selection Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {themesList.map((theme) => {
          const locked = isThemeLocked(theme.id);
          return (
            <Card
              key={theme.id}
              className={`cursor-pointer transition-all overflow-hidden relative ${
                locked ? 'opacity-75' : ''
              } ${
                selectedTheme === theme.id 
                  ? 'ring-2 ring-primary border-primary shadow-lg' 
                  : 'hover:border-primary/50 hover:shadow-md'
              }`}
              onClick={() => !locked && setSelectedTheme(theme.id)}
            >
              {locked && (
                <div className="absolute inset-0 z-10 bg-background/50 backdrop-blur-[1px] flex items-center justify-center">
                  <Badge variant="secondary" className="gap-1">
                    <Lock className="h-3 w-3" />
                    Grow Plan
                  </Badge>
                </div>
              )}
              <div className="h-28 relative overflow-hidden">
                <img 
                  src={getDefaultBanner(theme.id)} 
                  alt={theme.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-card via-card/20 to-transparent" />
                {selectedTheme === theme.id && !locked && (
                  <div className="absolute top-2 right-2 h-6 w-6 rounded-full bg-primary flex items-center justify-center">
                    <Check className="h-4 w-4 text-primary-foreground" />
                  </div>
                )}
                {store?.theme === theme.id && (
                  <div className="absolute top-2 left-2 px-2 py-0.5 rounded text-xs bg-primary/80 text-primary-foreground">
                    Current
                  </div>
                )}
              </div>
              <CardHeader className="py-3">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{theme.emoji}</span>
                  <CardTitle className="text-base">{theme.name}</CardTitle>
                </div>
                <CardDescription className="text-xs">{theme.description}</CardDescription>
              </CardHeader>
            </Card>
          );
        })}
      </div>

      {/* Theme Preview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="h-5 w-5" />
            Theme Preview: {themesList.find(t => t.id === selectedTheme)?.name}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg overflow-hidden border border-border">
            <div className="relative h-48">
              <img src={defaultBanner} alt="Banner preview" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-6">
                <div>
                  <h3 className="text-2xl font-bold text-white mb-1" style={{ fontFamily: `"${themeConfig.fonts.display}", serif` }}>
                    {themeDefaults.headline}
                  </h3>
                  <p className="text-white/80" style={{ fontFamily: `"${themeConfig.fonts.body}", sans-serif` }}>
                    {themeDefaults.tagline}
                  </p>
                </div>
              </div>
            </div>
            <div className="p-4 bg-card space-y-3">
              <div className="flex gap-2 flex-wrap">
                {themeDefaults.features.map((feature, i) => (
                  <span key={i} className="px-3 py-1 rounded-full text-xs bg-muted text-muted-foreground">
                    {feature}
                  </span>
                ))}
              </div>
              <div className="flex gap-3">
                <div 
                  className="h-9 px-5 rounded flex items-center justify-center text-sm font-medium"
                  style={{ 
                    backgroundColor: `hsl(${themeConfig.colors.primary})`,
                    color: `hsl(${themeConfig.colors.primaryForeground})`,
                    borderRadius: themeConfig.borderRadius,
                  }}
                >
                  {themeDefaults.ctaText}
                </div>
                <div 
                  className="h-9 px-5 rounded flex items-center justify-center text-sm font-medium border"
                  style={{ 
                    borderColor: `hsl(${themeConfig.colors.border})`,
                    color: `hsl(${themeConfig.colors.foreground})`,
                    borderRadius: themeConfig.borderRadius,
                  }}
                >
                  Learn More
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

    </div>
  );
}
