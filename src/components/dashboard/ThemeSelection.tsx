// Theme Selection Page
// Dedicated page for selecting store theme, accessible from dashboard navigation

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Palette, ArrowRight, Check, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { useStore } from '@/hooks/useStore';
import { supabase } from '@/integrations/supabase/client';
import { 
  BusinessType, 
  ThemePresetId, 
  StoreThemeConfig,
  getBusinessType,
  createDemoSections,
} from '@/lib/business-types';
import { getThemesForBusinessType, getThemePreset } from '@/lib/business-types/themes/presets';

const businessTypesList: { id: BusinessType; name: string; icon: string }[] = [
  { id: 'fashion', name: 'Fashion & Apparel', icon: '👗' },
  { id: 'electronics', name: 'Electronics & Tech', icon: '📱' },
  { id: 'food', name: 'Food & Beverages', icon: '🍕' },
  { id: 'beauty', name: 'Beauty & Cosmetics', icon: '💄' },
  { id: 'jewelry', name: 'Jewelry & Watches', icon: '💎' },
  { id: 'home', name: 'Home & Garden', icon: '🏠' },
  { id: 'kids', name: 'Kids & Baby', icon: '🧸' },
];

export function ThemeSelection() {
  const navigate = useNavigate();
  const { store, refetchStore } = useStore();
  const [selectedBusinessType, setSelectedBusinessType] = useState<BusinessType>('fashion');
  const [selectedTheme, setSelectedTheme] = useState<ThemePresetId>('fashion-luxe');
  const [isSaving, setIsSaving] = useState(false);

  // Load existing configuration
  useEffect(() => {
    if (store) {
      const settings = store.settings as Record<string, unknown> || {};
      const savedConfig = settings.storeThemeConfig as StoreThemeConfig | undefined;
      if (savedConfig) {
        setSelectedBusinessType(savedConfig.businessType || 'fashion');
        setSelectedTheme(savedConfig.themePreset || 'fashion-luxe');
      }
    }
  }, [store]);

  // Get themes for selected business type
  const themes = getThemesForBusinessType(selectedBusinessType);
  const currentTheme = getThemePreset(selectedTheme);

  // Handle business type change
  const handleBusinessTypeChange = (businessType: BusinessType) => {
    setSelectedBusinessType(businessType);
    const config = getBusinessType(businessType);
    if (config) {
      setSelectedTheme(config.defaultTheme);
    }
  };

  // Save theme configuration
  const handleSave = async () => {
    if (!store) return;

    setIsSaving(true);
    try {
      const { data: currentData } = await supabase
        .from('stores')
        .select('settings')
        .eq('id', store.id)
        .single();

      const existingSettings = (currentData?.settings as Record<string, unknown>) || {};
      const existingConfig = existingSettings.storeThemeConfig as StoreThemeConfig | undefined;

      const config: StoreThemeConfig = {
        businessType: selectedBusinessType,
        themePreset: selectedTheme,
        pages: existingConfig?.pages || {
          homepage: createDemoSections(selectedBusinessType),
          collection: [],
          product: [],
          cart: [],
          checkout: [],
        },
        globalSettings: existingConfig?.globalSettings || {},
      };

      const newSettings = { ...existingSettings, storeThemeConfig: config };

      const { error } = await supabase
        .from('stores')
        .update({ settings: newSettings as never })
        .eq('id', store.id);

      if (error) throw error;

      await refetchStore();
      toast.success('Theme saved successfully!');
    } catch (error) {
      console.error('Error saving theme:', error);
      toast.error('Failed to save theme');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Palette className="h-6 w-6" />
            Store Theme
          </h1>
          <p className="text-muted-foreground mt-1">
            Select a business category and theme for your store
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={() => navigate('/new-page-builder')}>
            <Sparkles className="h-4 w-4 mr-2" />
            Open Page Builder
          </Button>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? 'Saving...' : 'Save Theme'}
          </Button>
        </div>
      </div>

      {/* Business Type Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Business Category</CardTitle>
          <CardDescription>
            Choose the category that best describes your store
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
            {businessTypesList.map((type) => (
              <button
                key={type.id}
                onClick={() => handleBusinessTypeChange(type.id)}
                className={cn(
                  'flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all',
                  selectedBusinessType === type.id
                    ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                    : 'border-border hover:border-primary/50'
                )}
              >
                <span className="text-3xl">{type.icon}</span>
                <span className="text-sm font-medium text-center">{type.name}</span>
                {selectedBusinessType === type.id && (
                  <Check className="h-4 w-4 text-primary" />
                )}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Theme Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Theme Style</CardTitle>
          <CardDescription>
            Select a theme designed for {getBusinessType(selectedBusinessType)?.name}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {themes.map((theme) => {
              const isSelected = selectedTheme === theme.id;
              
              return (
                <button
                  key={theme.id}
                  onClick={() => setSelectedTheme(theme.id)}
                  className={cn(
                    'relative rounded-xl border-2 overflow-hidden transition-all text-left',
                    isSelected
                      ? 'border-primary ring-2 ring-primary/20'
                      : 'border-border hover:border-primary/50'
                  )}
                >
                  {/* Theme Preview */}
                  <div 
                    className="aspect-[16/9] relative"
                    style={{
                      backgroundColor: `hsl(${theme.tokens.colors.background})`,
                    }}
                  >
                    {/* Mini preview of theme */}
                    <div className="absolute inset-0 p-4 flex flex-col">
                      {/* Header preview */}
                      <div 
                        className="h-8 rounded flex items-center px-3 gap-2"
                        style={{ backgroundColor: `hsl(${theme.tokens.colors.card})` }}
                      >
                        <div 
                          className="w-10 h-4 rounded"
                          style={{ backgroundColor: `hsl(${theme.tokens.colors.primary})` }}
                        />
                        <div className="flex-1" />
                        <div className="flex gap-2">
                          {[1, 2, 3].map((i) => (
                            <div 
                              key={i}
                              className="w-8 h-2 rounded"
                              style={{ backgroundColor: `hsl(${theme.tokens.colors.muted})` }}
                            />
                          ))}
                        </div>
                      </div>

                      {/* Hero preview */}
                      <div 
                        className="flex-1 mt-3 rounded flex items-center justify-center"
                        style={{ backgroundColor: `hsl(${theme.tokens.colors.muted})` }}
                      >
                        <div className="text-center">
                          <div 
                            className="w-32 h-5 rounded mx-auto mb-2"
                            style={{ backgroundColor: `hsl(${theme.tokens.colors.foreground})` }}
                          />
                          <div 
                            className="w-20 h-3 rounded mx-auto mb-4"
                            style={{ backgroundColor: `hsl(${theme.tokens.colors.mutedForeground})` }}
                          />
                          <div 
                            className="w-16 h-6 rounded mx-auto"
                            style={{ backgroundColor: `hsl(${theme.tokens.colors.primary})` }}
                          />
                        </div>
                      </div>

                      {/* Products preview */}
                      <div className="mt-3 grid grid-cols-4 gap-2">
                        {[1, 2, 3, 4].map((i) => (
                          <div key={i}>
                            <div 
                              className="aspect-square rounded"
                              style={{ backgroundColor: `hsl(${theme.tokens.colors.muted})` }}
                            />
                            <div 
                              className="h-1.5 mt-1 rounded w-3/4"
                              style={{ backgroundColor: `hsl(${theme.tokens.colors.foreground})` }}
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Selected indicator */}
                    {isSelected && (
                      <div className="absolute top-3 right-3 w-7 h-7 rounded-full bg-primary flex items-center justify-center">
                        <Check className="h-4 w-4 text-primary-foreground" />
                      </div>
                    )}
                  </div>

                  {/* Theme Info */}
                  <div className="p-4 border-t">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-lg">{theme.name}</h3>
                      <div className="flex gap-1.5">
                        {/* Color swatches */}
                        <div 
                          className="w-5 h-5 rounded-full border shadow-sm"
                          style={{ backgroundColor: `hsl(${theme.tokens.colors.primary})` }}
                          title="Primary"
                        />
                        <div 
                          className="w-5 h-5 rounded-full border shadow-sm"
                          style={{ backgroundColor: `hsl(${theme.tokens.colors.secondary})` }}
                          title="Secondary"
                        />
                        <div 
                          className="w-5 h-5 rounded-full border shadow-sm"
                          style={{ backgroundColor: `hsl(${theme.tokens.colors.accent})` }}
                          title="Accent"
                        />
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">
                      {theme.description}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="font-medium">Typography:</span>
                      <span style={{ fontFamily: theme.tokens.typography.displayFont }}>
                        {theme.tokens.typography.displayFont.split(',')[0].replace(/"/g, '')}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Current Selection Summary */}
      {currentTheme && (
        <Card className="bg-muted/30">
          <CardContent className="py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex gap-1.5">
                  <div 
                    className="w-8 h-8 rounded-full border-2 shadow-sm"
                    style={{ backgroundColor: `hsl(${currentTheme.tokens.colors.primary})` }}
                  />
                  <div 
                    className="w-8 h-8 rounded-full border-2 shadow-sm"
                    style={{ backgroundColor: `hsl(${currentTheme.tokens.colors.secondary})` }}
                  />
                  <div 
                    className="w-8 h-8 rounded-full border-2 shadow-sm"
                    style={{ backgroundColor: `hsl(${currentTheme.tokens.colors.accent})` }}
                  />
                </div>
                <div>
                  <p className="font-medium">
                    {getBusinessType(selectedBusinessType)?.name} - {currentTheme.name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {currentTheme.description}
                  </p>
                </div>
              </div>
              <Button variant="outline" onClick={() => navigate(`/store/${store?.slug}`)} className="gap-2">
                Preview Store
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default ThemeSelection;
