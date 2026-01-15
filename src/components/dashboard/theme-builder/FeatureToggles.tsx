import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { FeatureToggles as FeatureTogglesType } from '@/lib/themeBuilder';
import { 
  Heart, GitCompare, Eye, Ruler, Bell, 
  Package, Clock, Shield, ShoppingCart, 
  Globe, Languages, Moon
} from 'lucide-react';

interface FeatureTogglesProps {
  features: FeatureTogglesType;
  onChange: (features: FeatureTogglesType) => void;
}

interface FeatureToggleItemProps {
  icon: React.ReactNode;
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

function FeatureToggleItem({ icon, label, description, checked, onChange }: FeatureToggleItemProps) {
  return (
    <div className="flex items-center justify-between py-3">
      <div className="flex items-center gap-3">
        <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center text-muted-foreground">
          {icon}
        </div>
        <div>
          <Label className="text-sm font-medium cursor-pointer">{label}</Label>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

export function FeatureToggles({ features, onChange }: FeatureTogglesProps) {
  const updateFeature = (key: keyof FeatureTogglesType, value: boolean) => {
    onChange({ ...features, [key]: value });
  };

  return (
    <div className="space-y-4">
      <div>
        <h3 className="font-semibold text-sm mb-1">Store Features</h3>
        <p className="text-xs text-muted-foreground">
          Enable or disable features across your store
        </p>
      </div>

      <ScrollArea className="h-[calc(100vh-280px)]">
        <div className="pr-4 space-y-1">
          {/* Product Features */}
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider py-2">
              Product Features
            </p>
            
            <FeatureToggleItem
              icon={<Heart className="h-4 w-4" />}
              label="Wishlist"
              description="Allow customers to save products"
              checked={features.wishlist}
              onChange={(v) => updateFeature('wishlist', v)}
            />
            
            <FeatureToggleItem
              icon={<GitCompare className="h-4 w-4" />}
              label="Compare Products"
              description="Enable product comparison"
              checked={features.compare}
              onChange={(v) => updateFeature('compare', v)}
            />
            
            <FeatureToggleItem
              icon={<Eye className="h-4 w-4" />}
              label="Quick View"
              description="Show product details in modal"
              checked={features.quickView}
              onChange={(v) => updateFeature('quickView', v)}
            />
            
            <FeatureToggleItem
              icon={<Ruler className="h-4 w-4" />}
              label="Size Guide"
              description="Display size charts on products"
              checked={features.sizeGuide}
              onChange={(v) => updateFeature('sizeGuide', v)}
            />
            
            <FeatureToggleItem
              icon={<Bell className="h-4 w-4" />}
              label="Stock Alerts"
              description="Show low stock warnings"
              checked={features.stockAlerts}
              onChange={(v) => updateFeature('stockAlerts', v)}
            />
          </div>

          <Separator className="my-4" />

          {/* Display Features */}
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider py-2">
              Display Features
            </p>
            
            <FeatureToggleItem
              icon={<Package className="h-4 w-4" />}
              label="Related Products"
              description="Show similar products"
              checked={features.relatedProducts}
              onChange={(v) => updateFeature('relatedProducts', v)}
            />
            
            <FeatureToggleItem
              icon={<Clock className="h-4 w-4" />}
              label="Recently Viewed"
              description="Display browsing history"
              checked={features.recentlyViewed}
              onChange={(v) => updateFeature('recentlyViewed', v)}
            />
            
            <FeatureToggleItem
              icon={<Shield className="h-4 w-4" />}
              label="Trust Badges"
              description="Show security badges"
              checked={features.trustBadges}
              onChange={(v) => updateFeature('trustBadges', v)}
            />
            
            <FeatureToggleItem
              icon={<ShoppingCart className="h-4 w-4" />}
              label="Sticky Add to Cart"
              description="Fixed cart button on scroll"
              checked={features.stickyAddToCart}
              onChange={(v) => updateFeature('stickyAddToCart', v)}
            />
          </div>

          <Separator className="my-4" />

          {/* Global Features */}
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider py-2">
              Global Settings
            </p>
            
            <FeatureToggleItem
              icon={<Globe className="h-4 w-4" />}
              label="Currency Selector"
              description="Allow currency switching"
              checked={features.currencySelector}
              onChange={(v) => updateFeature('currencySelector', v)}
            />
            
            <FeatureToggleItem
              icon={<Languages className="h-4 w-4" />}
              label="Language Selector"
              description="Enable multi-language"
              checked={features.languageSelector}
              onChange={(v) => updateFeature('languageSelector', v)}
            />
            
            <FeatureToggleItem
              icon={<Moon className="h-4 w-4" />}
              label="Dark Mode Toggle"
              description="Let users switch themes"
              checked={features.darkMode}
              onChange={(v) => updateFeature('darkMode', v)}
            />
          </div>

          {/* Reviews toggle */}
          <Separator className="my-4" />
          
          <FeatureToggleItem
            icon={<span className="text-sm">⭐</span>}
            label="Product Reviews"
            description="Display customer reviews"
            checked={features.reviews}
            onChange={(v) => updateFeature('reviews', v)}
          />
        </div>
      </ScrollArea>
    </div>
  );
}
