// Theme Selector for Merchants
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { allThemes, ThemeConfig } from '@/themes';
import { useStore } from '@/hooks/useStore';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Check, ArrowLeft, ExternalLink } from 'lucide-react';

export default function ThemeSelector() {
  const navigate = useNavigate();
  const { store, refetchStore } = useStore();
  const { toast } = useToast();
  const [selectedTheme, setSelectedTheme] = useState<string>(
    (store?.settings as { themeId?: string })?.themeId || 'fashion'
  );
  const [saving, setSaving] = useState(false);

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
      toast({ title: 'Theme Applied!', description: 'Your storefront has been updated.' });
      refetchStore();
    }
    setSaving(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate('/dashboard')}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-xl font-bold">Choose Your Theme</h1>
              <p className="text-sm text-muted-foreground">Select a professional theme for your store</p>
            </div>
          </div>
          {store && (
            <Button variant="outline" asChild>
              <a href={`/store/${store.slug}`} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-4 w-4 mr-2" />
                Preview Store
              </a>
            </Button>
          )}
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {allThemes.map((theme: ThemeConfig) => (
            <Card 
              key={theme.id}
              className={`cursor-pointer transition-all hover:shadow-lg ${
                selectedTheme === theme.id ? 'ring-2 ring-primary' : ''
              }`}
              onClick={() => handleApplyTheme(theme.id)}
            >
              <div className="aspect-video bg-gradient-to-br from-muted to-muted/50 relative">
                {selectedTheme === theme.id && (
                  <div className="absolute top-2 right-2 bg-primary text-primary-foreground rounded-full p-1">
                    <Check className="h-4 w-4" />
                  </div>
                )}
              </div>
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold">{theme.name}</h3>
                  <Badge variant="secondary" className="text-xs">Free</Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-3">{theme.description}</p>
                <div className="flex flex-wrap gap-1">
                  {theme.inspiration.slice(0, 2).map((site) => (
                    <Badge key={site} variant="outline" className="text-xs">
                      {site}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
