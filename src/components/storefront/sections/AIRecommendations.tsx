import { Link } from 'react-router-dom';
import { Package, ShoppingCart, Sparkles, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeConfig } from '@/lib/themes';
import { motion } from 'framer-motion';

interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  compare_at_price: number | null;
  images: string[];
}

interface AIRecommendationsProps {
  products: Product[];
  storeSlug: string;
  theme: ThemeConfig;
  loading?: boolean;
  onAddToCart?: (product: { id: string; name: string; price: number; image: string }) => void;
}

export function AIRecommendations({ 
  products, 
  storeSlug, 
  theme, 
  loading = false,
  onAddToCart 
}: AIRecommendationsProps) {
  if (loading) {
    return (
      <section className="mt-16">
        <div className="flex items-center gap-2 mb-6">
          <Sparkles className="h-5 w-5 text-primary animate-pulse" />
          <h2 
            className="text-2xl font-bold text-foreground" 
            style={{ fontFamily: 'var(--font-display)' }}
          >
            AI Picks for You
          </h2>
        </div>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-2 text-muted-foreground">Finding perfect matches...</span>
        </div>
      </section>
    );
  }

  if (products.length === 0) return null;

  return (
    <section className="mt-16">
      <div className="flex items-center gap-2 mb-6">
        <motion.div
          animate={{ rotate: [0, 15, -15, 0] }}
          transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
        >
          <Sparkles className="h-5 w-5 text-primary" />
        </motion.div>
        <h2 
          className="text-2xl font-bold text-foreground" 
          style={{ fontFamily: 'var(--font-display)' }}
        >
          AI Picks for You
        </h2>
        <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
          Personalized
        </span>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {products.map((product, index) => {
          const discount = product.compare_at_price 
            ? Math.round((1 - product.price / product.compare_at_price) * 100) 
            : 0;

          return (
            <motion.div 
              key={product.id} 
              className="group"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
            >
              <Link to={`/store/${storeSlug}/product/${product.slug}`}>
                <div 
                  className="aspect-square rounded-xl bg-muted overflow-hidden mb-3 relative ring-2 ring-primary/20 hover:ring-primary/40 transition-all" 
                  style={{ borderRadius: theme.borderRadius }}
                >
                  {product.images[0] ? (
                    <img 
                      src={product.images[0]} 
                      alt={product.name} 
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300" 
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center">
                      <Package className="h-8 w-8 text-muted-foreground" />
                    </div>
                  )}
                  {discount > 0 && (
                    <span 
                      className="absolute top-2 left-2 px-2 py-1 text-xs font-bold rounded"
                      style={{ 
                        backgroundColor: 'hsl(var(--destructive))', 
                        color: 'hsl(var(--destructive-foreground))' 
                      }}
                    >
                      -{discount}%
                    </span>
                  )}
                  <div className="absolute top-2 right-2">
                    <span className="bg-primary text-primary-foreground text-[10px] px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                      <Sparkles className="h-2.5 w-2.5" />
                      AI Pick
                    </span>
                  </div>
                </div>
              </Link>
              <h3 className="font-medium text-foreground group-hover:text-primary transition-colors line-clamp-2">
                <Link to={`/store/${storeSlug}/product/${product.slug}`}>
                  {product.name}
                </Link>
              </h3>
              <div className="flex items-center gap-2 mt-1">
                <p className="text-primary font-bold">${product.price.toFixed(2)}</p>
                {product.compare_at_price && (
                  <p className="text-muted-foreground text-sm line-through">
                    ${product.compare_at_price.toFixed(2)}
                  </p>
                )}
              </div>
              {onAddToCart && (
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full mt-2"
                  onClick={() => onAddToCart({
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    image: product.images[0] || ''
                  })}
                  style={{ borderRadius: theme.borderRadius }}
                >
                  <ShoppingCart className="h-3 w-3 mr-1" />
                  Add to Cart
                </Button>
              )}
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
