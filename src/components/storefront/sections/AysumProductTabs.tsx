import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Heart, Eye, ShoppingBag, Plus, Check, ArrowRight } from 'lucide-react';
import { ThemeConfig } from '@/lib/themes';
import { useWishlist } from '@/hooks/useWishlist';
import { toast } from 'sonner';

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

export interface AysumProductTabsProps {
  products: Product[];
  storeSlug: string;
  storeId: string;
  onAddToCart: (product: any) => void;
  theme: ThemeConfig;
  title?: string;
}

export function AysumProductTabs({ products, storeSlug, storeId, onAddToCart, theme, title }: AysumProductTabsProps) {
  const [activeTab, setActiveTab] = useState<'all' | 'featured' | 'sale'>('all');
  const { isInWishlist, toggleWishlist } = useWishlist();
  const [hoveredProduct, setHoveredProduct] = useState<string | null>(null);
  const [addedProducts, setAddedProducts] = useState<Set<string>>(new Set());

  const featuredProducts = products.filter(p => p.is_featured);
  const saleProducts = products.filter(p => p.compare_at_price && p.compare_at_price > p.price);

  const getActiveProducts = () => {
    switch (activeTab) {
      case 'featured': return featuredProducts.length > 0 ? featuredProducts : products.slice(0, 8);
      case 'sale': return saleProducts.length > 0 ? saleProducts : products.slice(0, 8);
      default: return products.slice(0, 8);
    }
  };

  const displayProducts = getActiveProducts();

  const handleAddToCart = (e: React.MouseEvent, product: Product) => {
    e.preventDefault();
    e.stopPropagation();
    onAddToCart({ id: product.id, name: product.name, price: product.price, image: product.images[0] || '' });
    setAddedProducts(prev => new Set(prev).add(product.id));
    toast.success('Added to bag');
    setTimeout(() => {
      setAddedProducts(prev => {
        const next = new Set(prev);
        next.delete(product.id);
        return next;
      });
    }, 2000);
  };

  const handleWishlistToggle = (e: React.MouseEvent, productId: string) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(productId, storeId);
  };

  const getDiscount = (product: Product) => {
    if (product.compare_at_price && product.compare_at_price > product.price) {
      return Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100);
    }
    return null;
  };

  // Get aspect ratio based on theme
  const getAspectRatio = () => {
    switch (theme.imageRatio) {
      case '1:1': return 'aspect-square';
      case '3:4': return 'aspect-[3/4]';
      case '4:5': return 'aspect-[4/5]';
      default: return 'aspect-[3/4]';
    }
  };

  return (
    <section className="py-16 md:py-24 bg-background">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground mb-2">
              Our Collection
            </p>
            <h2 
              className="text-2xl md:text-3xl lg:text-4xl font-light tracking-wide"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {title || 'Latest Products'}
            </h2>
          </div>

          {/* Tabs */}
          <div className="flex items-center gap-6">
            {(['all', 'featured', 'sale'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`text-xs font-medium tracking-[0.15em] uppercase pb-1 border-b-2 transition-colors ${
                  activeTab === tab
                    ? 'text-foreground border-foreground'
                    : 'text-muted-foreground border-transparent hover:text-foreground'
                }`}
              >
                {tab === 'all' ? 'All' : tab === 'featured' ? 'Featured' : 'On Sale'}
              </button>
            ))}
          </div>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {displayProducts.map((product) => {
            const discount = getDiscount(product);
            const inWishlist = isInWishlist(product.id);
            const isHovered = hoveredProduct === product.id;
            const isAdded = addedProducts.has(product.id);

            return (
              <div
                key={product.id}
                className="group"
                onMouseEnter={() => setHoveredProduct(product.id)}
                onMouseLeave={() => setHoveredProduct(null)}
              >
                <Link to={`/store/${storeSlug}/product/${product.slug}`} className="block">
                  {/* Image Container */}
                  <div className={`relative ${getAspectRatio()} bg-muted overflow-hidden`}>
                    {/* Main Image */}
                    <img
                      src={product.images[isHovered && product.images[1] ? 1 : 0] || '/placeholder.svg'}
                      alt={product.name}
                      className={`w-full h-full object-cover transition-all duration-700 ease-out ${
                        theme.hoverEffect === 'zoom' && isHovered ? 'scale-105' : 'scale-100'
                      }`}
                      loading="lazy"
                    />

                    {/* Badges */}
                    {discount && (
                      <div className="absolute top-3 left-3 px-2 py-1 bg-foreground text-background text-[10px] font-medium uppercase tracking-wider">
                        -{discount}%
                      </div>
                    )}

                    {/* Hover Actions */}
                    <div className={`absolute inset-0 transition-opacity duration-300 ${isHovered ? 'opacity-100' : 'opacity-0'}`}>
                      {/* Quick Actions */}
                      <div className="absolute top-3 right-3 flex flex-col gap-2">
                        <button
                          onClick={(e) => handleWishlistToggle(e, product.id)}
                          className="h-9 w-9 rounded-full bg-background/90 backdrop-blur-sm flex items-center justify-center shadow-sm hover:bg-background transition-all hover:scale-105"
                        >
                          <Heart className={`h-4 w-4 ${inWishlist ? 'fill-foreground text-foreground' : 'text-foreground/70'}`} />
                        </button>
                        <button
                          onClick={(e) => e.preventDefault()}
                          className="h-9 w-9 rounded-full bg-background/90 backdrop-blur-sm flex items-center justify-center shadow-sm hover:bg-background transition-all hover:scale-105"
                        >
                          <Eye className="h-4 w-4 text-foreground/70" />
                        </button>
                      </div>

                      {/* Add to Cart Button */}
                      <div className="absolute bottom-0 left-0 right-0 p-3">
                        <button
                          onClick={(e) => handleAddToCart(e, product)}
                          className="w-full h-11 bg-foreground text-background text-xs font-medium uppercase tracking-[0.1em] flex items-center justify-center gap-2 hover:bg-foreground/90 transition-colors"
                        >
                          {isAdded ? (
                            <>
                              <Check className="h-4 w-4" />
                              Added to Bag
                            </>
                          ) : (
                            <>
                              <Plus className="h-4 w-4" />
                              Add to Bag
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Wishlist indicator when not hovered */}
                    {inWishlist && !isHovered && (
                      <div className="absolute top-3 right-3">
                        <div className="h-8 w-8 rounded-full bg-background/80 flex items-center justify-center">
                          <Heart className="h-4 w-4 fill-foreground text-foreground" />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Product Info */}
                  <div className="pt-4 text-center">
                    <h3 className="text-sm font-medium text-foreground mb-1 line-clamp-1 group-hover:underline underline-offset-4 decoration-1">
                      {product.name}
                    </h3>
                    <div className="flex items-center justify-center gap-2">
                      {product.compare_at_price && product.compare_at_price > product.price && (
                        <span className="text-sm text-muted-foreground line-through">
                          ${product.compare_at_price.toFixed(2)}
                        </span>
                      )}
                      <span className="text-sm text-foreground">
                        ${product.price.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </Link>
              </div>
            );
          })}
        </div>

        {/* View All Button */}
        <div className="mt-12 text-center">
          <Button 
            variant="outline" 
            className="h-12 px-8 rounded-none border-foreground hover:bg-foreground hover:text-background text-xs uppercase tracking-[0.15em] transition-colors"
          >
            View All Products
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>
    </section>
  );
}
