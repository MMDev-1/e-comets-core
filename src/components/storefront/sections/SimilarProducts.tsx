import { Link } from 'react-router-dom';
import { Package, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeConfig } from '@/lib/themes';

interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  compare_at_price: number | null;
  images: string[];
}

interface SimilarProductsProps {
  products: Product[];
  storeSlug: string;
  theme: ThemeConfig;
  title?: string;
  onAddToCart?: (product: { id: string; name: string; price: number; image: string }) => void;
}

export function SimilarProducts({ products, storeSlug, theme, title = 'You May Also Like', onAddToCart }: SimilarProductsProps) {
  if (products.length === 0) return null;

  return (
    <section className="mt-16">
      <h2 
        className="text-2xl font-bold text-foreground mb-6" 
        style={{ fontFamily: 'var(--font-display)' }}
      >
        {title}
      </h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {products.map((product) => {
          const discount = product.compare_at_price 
            ? Math.round((1 - product.price / product.compare_at_price) * 100) 
            : 0;

          return (
            <div key={product.id} className="group">
              <Link to={`/store/${storeSlug}/product/${product.slug}`}>
                <div 
                  className="aspect-square rounded-xl bg-muted overflow-hidden mb-3 relative" 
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
            </div>
          );
        })}
      </div>
    </section>
  );
}
