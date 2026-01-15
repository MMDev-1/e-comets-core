import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowRight, Grid3X3, LayoutGrid, Rows3 } from 'lucide-react';
import { ThemeConfig } from '@/lib/themes';
import { ModernProductCard } from './ModernProductCard';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

interface Product {
  id: string;
  name: string;
  slug: string;
  short_description: string | null;
  price: number;
  compare_at_price: number | null;
  images: string[];
  is_featured: boolean;
}

export interface ModernProductGridProps {
  products: Product[];
  storeSlug: string;
  storeId: string;
  onAddToCart: (product: any) => void;
  theme: ThemeConfig;
  title?: string;
  subtitle?: string;
  showTabs?: boolean;
  maxProducts?: number;
}

type FilterTab = 'all' | 'featured' | 'sale' | 'new';
type GridLayout = 'default' | 'compact' | 'wide';

export function ModernProductGrid({ 
  products, 
  storeSlug, 
  storeId, 
  onAddToCart, 
  theme, 
  title = 'Our Collection',
  subtitle = 'Curated selection',
  showTabs = true,
  maxProducts = 12
}: ModernProductGridProps) {
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [layout, setLayout] = useState<GridLayout>('default');

  // Filter products based on active tab
  const filteredProducts = useMemo(() => {
    let filtered = products;
    switch (activeTab) {
      case 'featured':
        filtered = products.filter(p => p.is_featured);
        break;
      case 'sale':
        filtered = products.filter(p => p.compare_at_price && p.compare_at_price > p.price);
        break;
      case 'new':
        // Assuming newest are first in the array
        filtered = products.slice(0, Math.ceil(products.length / 2));
        break;
    }
    return filtered.slice(0, maxProducts);
  }, [products, activeTab, maxProducts]);

  // Fallback to all products if filter returns empty
  const displayProducts = filteredProducts.length > 0 ? filteredProducts : products.slice(0, maxProducts);

  // Theme-specific labels
  const getTabLabels = () => {
    switch (theme.id) {
      case 'cosmetics':
        return { all: 'All', featured: 'Best Sellers', sale: 'Offers', new: 'New In' };
      case 'electronics':
        return { all: 'All', featured: 'Top Rated', sale: 'Deals', new: 'Latest' };
      case 'fashion':
        return { all: 'All', featured: 'Trending', sale: 'Sale', new: 'New Arrivals' };
      case 'food':
        return { all: 'All', featured: 'Popular', sale: 'Specials', new: 'Fresh' };
      case 'home':
        return { all: 'All', featured: 'Favorites', sale: 'Clearance', new: 'Just In' };
      case 'health':
        return { all: 'All', featured: 'Top Picks', sale: 'Bundles', new: 'New' };
      case 'toys':
        return { all: 'All', featured: 'Hot Items', sale: 'Deals', new: 'Just Dropped' };
      default:
        return { all: 'All', featured: 'Featured', sale: 'On Sale', new: 'New' };
    }
  };

  const tabs = getTabLabels();

  const gridClasses = {
    default: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6',
    compact: 'grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-4',
    wide: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8'
  };

  return (
    <section className="py-12 md:py-20 bg-background">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <motion.div 
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 md:mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div>
            <span className="text-xs uppercase tracking-[0.25em] text-muted-foreground mb-2 block">
              {subtitle}
            </span>
            <h2 
              className="text-2xl md:text-3xl lg:text-4xl font-light tracking-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {title}
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            {/* Tabs */}
            {showTabs && (
              <div className="flex items-center gap-1 bg-muted/50 rounded-full p-1">
                {(Object.keys(tabs) as FilterTab[]).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-4 py-2 text-xs font-medium uppercase tracking-wider rounded-full transition-all ${
                      activeTab === tab
                        ? 'bg-foreground text-background shadow-sm'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {tabs[tab]}
                  </button>
                ))}
              </div>
            )}

            {/* Layout Toggle - Desktop only */}
            <div className="hidden lg:flex items-center gap-1 border border-border rounded-lg p-1">
              <button
                onClick={() => setLayout('default')}
                className={`p-2 rounded transition-colors ${
                  layout === 'default' ? 'bg-muted' : 'hover:bg-muted/50'
                }`}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                onClick={() => setLayout('compact')}
                className={`p-2 rounded transition-colors ${
                  layout === 'compact' ? 'bg-muted' : 'hover:bg-muted/50'
                }`}
              >
                <Grid3X3 className="h-4 w-4" />
              </button>
              <button
                onClick={() => setLayout('wide')}
                className={`p-2 rounded transition-colors ${
                  layout === 'wide' ? 'bg-muted' : 'hover:bg-muted/50'
                }`}
              >
                <Rows3 className="h-4 w-4" />
              </button>
            </div>
          </div>
        </motion.div>

        {/* Products Grid */}
        <div className={`grid ${gridClasses[layout]}`}>
          {displayProducts.map((product, index) => (
            <ModernProductCard
              key={product.id}
              product={product}
              storeSlug={storeSlug}
              storeId={storeId}
              onAddToCart={onAddToCart}
              theme={theme}
              index={index}
            />
          ))}
        </div>

        {/* View All Button */}
        <motion.div 
          className="mt-10 md:mt-14 text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <Link to={`/store/${storeSlug}/products`}>
            <Button 
              variant="outline" 
              size="lg"
              className="rounded-full px-8 h-12 text-xs uppercase tracking-wider font-medium border-2 hover:bg-foreground hover:text-background hover:border-foreground transition-all"
            >
              View All Products
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
