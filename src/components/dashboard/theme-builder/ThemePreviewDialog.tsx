// Theme Preview Dialog - Shows how each industry layout looks with sample data

import { useState, useMemo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Monitor, Smartphone, Tablet, Check, ChevronRight, 
  ShoppingBag, Heart, Search, Menu, Star, Truck 
} from 'lucide-react';
import { 
  BusinessTheme, 
  businessThemes, 
  ThemeDefinition,
  createDefaultThemeBuilderConfig 
} from '@/lib/themeBuilder';
import { cn } from '@/lib/utils';

interface ThemePreviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentTheme?: BusinessTheme;
  onSelectTheme: (themeId: BusinessTheme) => void;
}

// Sample data for preview
const sampleProducts = [
  { id: '1', name: 'Classic White Shirt', price: 89.00, comparePrice: 129.00, image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400', featured: true },
  { id: '2', name: 'Premium Denim Jeans', price: 149.00, image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=400', featured: true },
  { id: '3', name: 'Leather Crossbody Bag', price: 199.00, image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400', featured: true },
  { id: '4', name: 'Minimalist Watch', price: 249.00, comparePrice: 299.00, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400', featured: true },
];

const sampleCategories = [
  { id: '1', name: 'New Arrivals', image: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=400' },
  { id: '2', name: 'Best Sellers', image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=400' },
  { id: '3', name: 'Sale', image: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=400' },
];

type ViewMode = 'desktop' | 'tablet' | 'mobile';

export function ThemePreviewDialog({
  open,
  onOpenChange,
  currentTheme,
  onSelectTheme,
}: ThemePreviewDialogProps) {
  const [selectedTheme, setSelectedTheme] = useState<BusinessTheme>(currentTheme || 'clothing-accessories');
  const [viewMode, setViewMode] = useState<ViewMode>('desktop');
  const [previewPage, setPreviewPage] = useState<'home' | 'product' | 'cart'>('home');

  const theme = businessThemes[selectedTheme];
  const config = useMemo(() => createDefaultThemeBuilderConfig(selectedTheme), [selectedTheme]);

  const getPreviewStyles = () => {
    const colors = theme.colors;
    return {
      '--preview-primary': `hsl(${colors.primary})`,
      '--preview-primary-fg': `hsl(${colors.primaryForeground})`,
      '--preview-background': `hsl(${colors.background})`,
      '--preview-foreground': `hsl(${colors.foreground})`,
      '--preview-muted': `hsl(${colors.muted})`,
      '--preview-muted-fg': `hsl(${colors.mutedForeground})`,
      '--preview-card': `hsl(${colors.card})`,
      '--preview-border': `hsl(${colors.border})`,
      '--preview-accent': `hsl(${colors.accent})`,
      fontFamily: `"${theme.typography.bodyFont}", sans-serif`,
    } as React.CSSProperties;
  };

  const viewportClasses = {
    desktop: 'w-full h-[600px]',
    tablet: 'w-[768px] h-[600px] mx-auto',
    mobile: 'w-[375px] h-[600px] mx-auto',
  };

  const handleApply = () => {
    onSelectTheme(selectedTheme);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl h-[90vh] flex flex-col p-0">
        <DialogHeader className="px-6 py-4 border-b">
          <div className="flex items-center justify-between">
            <DialogTitle>Theme Preview</DialogTitle>
            <div className="flex items-center gap-4">
              {/* Viewport Toggle */}
              <div className="flex items-center border rounded-lg p-1 bg-muted/50">
                <Button 
                  variant={viewMode === 'desktop' ? 'secondary' : 'ghost'} 
                  size="sm" 
                  onClick={() => setViewMode('desktop')}
                  className="h-8 px-3"
                >
                  <Monitor className="h-4 w-4" />
                </Button>
                <Button 
                  variant={viewMode === 'tablet' ? 'secondary' : 'ghost'} 
                  size="sm" 
                  onClick={() => setViewMode('tablet')}
                  className="h-8 px-3"
                >
                  <Tablet className="h-4 w-4" />
                </Button>
                <Button 
                  variant={viewMode === 'mobile' ? 'secondary' : 'ghost'} 
                  size="sm" 
                  onClick={() => setViewMode('mobile')}
                  className="h-8 px-3"
                >
                  <Smartphone className="h-4 w-4" />
                </Button>
              </div>
              <Button onClick={handleApply} className="gap-2">
                <Check className="h-4 w-4" />
                Apply Theme
              </Button>
            </div>
          </div>
        </DialogHeader>

        <div className="flex flex-1 overflow-hidden">
          {/* Theme Selector Sidebar */}
          <div className="w-64 border-r bg-muted/30 overflow-y-auto">
            <div className="p-4 space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                Industry Themes
              </h3>
              {Object.values(businessThemes).map((t) => (
                <button
                  key={t.id}
                  onClick={() => setSelectedTheme(t.id)}
                  className={cn(
                    'w-full flex items-center gap-3 p-3 rounded-lg text-left transition-all',
                    selectedTheme === t.id 
                      ? 'bg-primary text-primary-foreground' 
                      : 'hover:bg-muted'
                  )}
                >
                  <span className="text-2xl">{t.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm truncate">{t.name}</div>
                    <div className={cn(
                      'text-xs truncate',
                      selectedTheme === t.id ? 'text-primary-foreground/80' : 'text-muted-foreground'
                    )}>
                      {t.industry}
                    </div>
                  </div>
                  {selectedTheme === t.id && <Check className="h-4 w-4 flex-shrink-0" />}
                </button>
              ))}
            </div>
          </div>

          {/* Preview Area */}
          <div className="flex-1 flex flex-col overflow-hidden bg-muted/20">
            {/* Page Tabs */}
            <div className="px-4 py-2 border-b bg-background">
              <Tabs value={previewPage} onValueChange={(v) => setPreviewPage(v as any)}>
                <TabsList className="grid w-full max-w-sm grid-cols-3">
                  <TabsTrigger value="home">Homepage</TabsTrigger>
                  <TabsTrigger value="product">Product</TabsTrigger>
                  <TabsTrigger value="cart">Cart</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            {/* Preview Frame */}
            <div className="flex-1 overflow-auto p-4">
              <div 
                className={cn(
                  'rounded-lg border shadow-lg overflow-hidden bg-white transition-all',
                  viewportClasses[viewMode]
                )}
                style={getPreviewStyles()}
              >
                <ScrollArea className="h-full">
                  {/* Mock Header */}
                  <div 
                    className="sticky top-0 z-10 border-b px-4 py-3 flex items-center justify-between"
                    style={{ 
                      backgroundColor: 'var(--preview-background)',
                      borderColor: 'var(--preview-border)',
                    }}
                  >
                    <div className="flex items-center gap-4">
                      {viewMode === 'mobile' && <Menu className="h-5 w-5" style={{ color: 'var(--preview-foreground)' }} />}
                      <span 
                        className="font-semibold text-lg"
                        style={{ 
                          color: 'var(--preview-foreground)',
                          fontFamily: `"${theme.typography.displayFont}", serif`,
                        }}
                      >
                        Sample Store
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Search className="h-5 w-5" style={{ color: 'var(--preview-muted-fg)' }} />
                      <Heart className="h-5 w-5" style={{ color: 'var(--preview-muted-fg)' }} />
                      <div className="relative">
                        <ShoppingBag className="h-5 w-5" style={{ color: 'var(--preview-foreground)' }} />
                        <span 
                          className="absolute -top-1 -right-1 h-4 w-4 rounded-full text-[10px] flex items-center justify-center"
                          style={{ 
                            backgroundColor: 'var(--preview-primary)',
                            color: 'var(--preview-primary-fg)',
                          }}
                        >
                          3
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Mock Content */}
                  <div style={{ backgroundColor: 'var(--preview-background)' }}>
                    {previewPage === 'home' && (
                      <PreviewHomePage theme={theme} viewMode={viewMode} />
                    )}
                    {previewPage === 'product' && (
                      <PreviewProductPage theme={theme} viewMode={viewMode} />
                    )}
                    {previewPage === 'cart' && (
                      <PreviewCartPage theme={theme} viewMode={viewMode} />
                    )}
                  </div>
                </ScrollArea>
              </div>
            </div>

            {/* Theme Info */}
            <div className="px-4 py-3 border-t bg-background">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">{theme.name}</h4>
                  <p className="text-sm text-muted-foreground">{theme.description}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{theme.layout.headerStyle} header</Badge>
                  <Badge variant="outline">{theme.layout.productCardStyle} cards</Badge>
                  <Badge variant="outline">{theme.layout.gridColumns} columns</Badge>
                </div>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Preview page components
function PreviewHomePage({ theme, viewMode }: { theme: ThemeDefinition; viewMode: ViewMode }) {
  const isMobile = viewMode === 'mobile';
  const columns = isMobile ? 2 : theme.layout.gridColumns;

  return (
    <div>
      {/* Hero */}
      <div 
        className="relative h-64 flex items-center justify-center text-center px-4"
        style={{ 
          background: `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url(https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1200) center/cover`,
        }}
      >
        <div>
          <h1 
            className="text-white text-2xl md:text-3xl font-light mb-2"
            style={{ fontFamily: `"${theme.typography.displayFont}", serif` }}
          >
            New Season
          </h1>
          <p className="text-white/80 text-sm mb-4">Discover our latest collection</p>
          <button 
            className="px-6 py-2 text-sm font-medium"
            style={{ 
              backgroundColor: 'var(--preview-primary)',
              color: 'var(--preview-primary-fg)',
              borderRadius: theme.layout.borderRadius === 'none' ? '0' : theme.layout.borderRadius === 'large' ? '9999px' : '6px',
            }}
          >
            Shop Now
          </button>
        </div>
      </div>

      {/* Categories */}
      <div className="p-4">
        <h2 
          className="text-lg font-medium mb-4 text-center"
          style={{ 
            color: 'var(--preview-foreground)',
            fontFamily: `"${theme.typography.displayFont}", serif`,
          }}
        >
          Shop by Category
        </h2>
        <div className={`grid gap-3 ${isMobile ? 'grid-cols-2' : 'grid-cols-3'}`}>
          {sampleCategories.map((cat) => (
            <div 
              key={cat.id} 
              className="relative aspect-square overflow-hidden"
              style={{ borderRadius: theme.layout.borderRadius === 'large' ? '12px' : theme.layout.borderRadius === 'medium' ? '8px' : '0' }}
            >
              <img src={cat.image} alt={cat.name} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                <span className="text-white font-medium text-sm">{cat.name}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Products */}
      <div className="p-4">
        <h2 
          className="text-lg font-medium mb-4 text-center"
          style={{ 
            color: 'var(--preview-foreground)',
            fontFamily: `"${theme.typography.displayFont}", serif`,
          }}
        >
          Featured Products
        </h2>
        <div className={`grid gap-3 ${isMobile ? 'grid-cols-2' : `grid-cols-${columns}`}`}>
          {sampleProducts.slice(0, isMobile ? 2 : 4).map((product) => (
            <div key={product.id}>
              <div 
                className="aspect-[3/4] mb-2 overflow-hidden"
                style={{ 
                  backgroundColor: 'var(--preview-muted)',
                  borderRadius: theme.layout.borderRadius === 'large' ? '12px' : theme.layout.borderRadius === 'medium' ? '8px' : '0',
                }}
              >
                <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
              </div>
              <h3 
                className="text-sm font-medium truncate"
                style={{ color: 'var(--preview-foreground)' }}
              >
                {product.name}
              </h3>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium" style={{ color: 'var(--preview-foreground)' }}>
                  ${product.price}
                </span>
                {product.comparePrice && (
                  <span className="text-xs line-through" style={{ color: 'var(--preview-muted-fg)' }}>
                    ${product.comparePrice}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PreviewProductPage({ theme, viewMode }: { theme: ThemeDefinition; viewMode: ViewMode }) {
  const isMobile = viewMode === 'mobile';
  const product = sampleProducts[0];

  return (
    <div className="p-4">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs mb-4" style={{ color: 'var(--preview-muted-fg)' }}>
        <span>Home</span>
        <ChevronRight className="h-3 w-3" />
        <span>Shop</span>
        <ChevronRight className="h-3 w-3" />
        <span style={{ color: 'var(--preview-foreground)' }}>{product.name}</span>
      </div>

      <div className={isMobile ? 'space-y-4' : 'grid grid-cols-2 gap-8'}>
        {/* Image */}
        <div 
          className="aspect-[3/4] overflow-hidden"
          style={{ 
            backgroundColor: 'var(--preview-muted)',
            borderRadius: theme.layout.borderRadius === 'large' ? '12px' : theme.layout.borderRadius === 'medium' ? '8px' : '0',
          }}
        >
          <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
        </div>

        {/* Details */}
        <div className="space-y-4">
          <h1 
            className="text-xl font-medium"
            style={{ 
              color: 'var(--preview-foreground)',
              fontFamily: `"${theme.typography.displayFont}", serif`,
            }}
          >
            {product.name}
          </h1>
          
          <div className="flex items-center gap-1">
            {[1,2,3,4,5].map((i) => (
              <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
            ))}
            <span className="text-xs ml-2" style={{ color: 'var(--preview-muted-fg)' }}>(24 reviews)</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-2xl font-medium" style={{ color: 'var(--preview-foreground)' }}>
              ${product.price}
            </span>
            {product.comparePrice && (
              <span className="text-lg line-through" style={{ color: 'var(--preview-muted-fg)' }}>
                ${product.comparePrice}
              </span>
            )}
          </div>

          <p className="text-sm" style={{ color: 'var(--preview-muted-fg)' }}>
            Premium quality classic white shirt made from 100% organic cotton. 
            Perfect for any occasion.
          </p>

          <button 
            className="w-full py-3 text-sm font-medium"
            style={{ 
              backgroundColor: 'var(--preview-primary)',
              color: 'var(--preview-primary-fg)',
              borderRadius: theme.layout.borderRadius === 'none' ? '0' : theme.layout.borderRadius === 'large' ? '9999px' : '6px',
            }}
          >
            Add to Bag
          </button>

          <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--preview-muted-fg)' }}>
            <Truck className="h-4 w-4" />
            Free shipping on orders over $100
          </div>
        </div>
      </div>
    </div>
  );
}

function PreviewCartPage({ theme, viewMode }: { theme: ThemeDefinition; viewMode: ViewMode }) {
  const isMobile = viewMode === 'mobile';

  return (
    <div className="p-4">
      <h1 
        className="text-xl font-medium mb-6 text-center"
        style={{ 
          color: 'var(--preview-foreground)',
          fontFamily: `"${theme.typography.displayFont}", serif`,
        }}
      >
        Shopping Bag
      </h1>

      <div className="space-y-4">
        {sampleProducts.slice(0, 2).map((product) => (
          <div 
            key={product.id} 
            className="flex gap-4 pb-4 border-b"
            style={{ borderColor: 'var(--preview-border)' }}
          >
            <div 
              className="w-20 aspect-[3/4] overflow-hidden flex-shrink-0"
              style={{ 
                backgroundColor: 'var(--preview-muted)',
                borderRadius: theme.layout.borderRadius === 'large' ? '8px' : theme.layout.borderRadius === 'medium' ? '4px' : '0',
              }}
            >
              <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-medium" style={{ color: 'var(--preview-foreground)' }}>
                {product.name}
              </h3>
              <p className="text-xs mt-1" style={{ color: 'var(--preview-muted-fg)' }}>
                Size: M
              </p>
              <div className="flex items-center justify-between mt-2">
                <span className="text-sm font-medium" style={{ color: 'var(--preview-foreground)' }}>
                  ${product.price}
                </span>
                <span className="text-xs" style={{ color: 'var(--preview-muted-fg)' }}>
                  Qty: 1
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 space-y-2">
        <div className="flex justify-between text-sm">
          <span style={{ color: 'var(--preview-muted-fg)' }}>Subtotal</span>
          <span style={{ color: 'var(--preview-foreground)' }}>$238.00</span>
        </div>
        <div className="flex justify-between text-sm">
          <span style={{ color: 'var(--preview-muted-fg)' }}>Shipping</span>
          <span style={{ color: 'var(--preview-muted-fg)' }}>Calculated at checkout</span>
        </div>
        <div className="flex justify-between font-medium pt-2 border-t" style={{ borderColor: 'var(--preview-border)' }}>
          <span style={{ color: 'var(--preview-foreground)' }}>Total</span>
          <span style={{ color: 'var(--preview-foreground)' }}>$238.00</span>
        </div>
      </div>

      <button 
        className="w-full py-3 mt-6 text-sm font-medium"
        style={{ 
          backgroundColor: 'var(--preview-primary)',
          color: 'var(--preview-primary-fg)',
          borderRadius: theme.layout.borderRadius === 'none' ? '0' : theme.layout.borderRadius === 'large' ? '9999px' : '6px',
        }}
      >
        Checkout
      </button>
    </div>
  );
}
