import { ProductCard } from './ProductCard';
import { Button } from '@/components/ui/button';
import { ArrowRight, Sparkles, TrendingUp, Star } from 'lucide-react';
import { ThemeConfig } from '@/lib/themes';

interface Product {
  id: string;
  name: string;
  slug: string;
  short_description: string | null;
  price: number;
  compare_at_price: number | null;
  images: string[];
  is_featured: boolean;
  category_id: string | null;
}

interface FeaturedProductsProps {
  products: Product[];
  storeSlug: string;
  onAddToCart: (product: { id: string; name: string; price: number; image: string }) => void;
  theme: ThemeConfig;
}

export function FeaturedProducts({ products, storeSlug, onAddToCart, theme }: FeaturedProductsProps) {
  if (products.length === 0) return null;

  const getIcon = () => {
    switch (theme.id) {
      case 'electronics':
        return <TrendingUp className="h-6 w-6 text-primary" />;
      case 'toys':
        return <Sparkles className="h-6 w-6 text-accent" />;
      default:
        return <Star className="h-6 w-6 text-primary fill-primary" />;
    }
  };

  const getTitle = () => {
    switch (theme.id) {
      case 'electronics':
        return 'Trending Now';
      case 'food':
        return 'Fresh Picks';
      case 'toys':
        return 'Top Picks for Kids';
      case 'health':
        return 'Best Sellers';
      default:
        return 'Featured Collection';
    }
  };

  const getSubtitle = () => {
    switch (theme.id) {
      case 'electronics':
        return 'The latest tech everyone is talking about';
      case 'food':
        return 'Hand-picked fresh items just for you';
      case 'toys':
        return 'Fun favorites that kids love';
      case 'health':
        return 'Our most popular wellness products';
      case 'cosmetics':
        return "Editor's picks and bestsellers";
      default:
        return "Curated products you'll love";
    }
  };

  const getSectionBg = () => {
    switch (theme.id) {
      case 'cosmetics':
        return 'bg-gradient-to-br from-muted via-background to-accent/10';
      case 'electronics':
        return 'bg-card/50';
      case 'toys':
        return 'bg-gradient-to-r from-primary/5 via-accent/5 to-secondary/10';
      default:
        return '';
    }
  };

  return (
    <section className={`py-12 md:py-20 ${getSectionBg()}`}>
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div className="flex items-start gap-4">
            <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center flex-shrink-0">
              {getIcon()}
            </div>
            <div>
              <h2 
                className="text-2xl md:text-3xl font-bold text-foreground"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {getTitle()}
              </h2>
              <p className="text-muted-foreground mt-1">{getSubtitle()}</p>
            </div>
          </div>
          <Button variant="outline" className="self-start md:self-auto">
            View All
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {products.slice(0, 4).map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              storeSlug={storeSlug}
              onAddToCart={onAddToCart}
              theme={theme}
              featured
            />
          ))}
        </div>

        {/* Additional CTA for some themes */}
        {(theme.id === 'cosmetics' || theme.id === 'health') && (
          <div className="mt-12 text-center">
            <p className="text-muted-foreground mb-4">
              Can't decide? Take our quiz to find your perfect match.
            </p>
            <Button variant="secondary" size="lg">
              <Sparkles className="mr-2 h-5 w-5" />
              Take the Quiz
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
