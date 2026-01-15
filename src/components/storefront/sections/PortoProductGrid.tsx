import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ThemeConfig } from '@/lib/themes';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Eye, ShoppingBag, Star, ChevronRight } from 'lucide-react';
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
  category_id: string | null;
  appliedPrice?: {
    finalPrice: number;
    originalPrice: number;
    hasDiscount: boolean;
    discountPercentage: number;
    ruleLabel?: string;
  };
}

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface PortoProductGridProps {
  products: Product[];
  categories?: Category[];
  storeSlug: string;
  storeId: string;
  onAddToCart: (product: any, quantity: number) => void;
  theme: ThemeConfig;
  title?: string;
  subtitle?: string;
  showTabs?: boolean;
  showViewAll?: boolean;
  maxProducts?: number;
}

export function PortoProductGrid({
  products,
  categories = [],
  storeSlug,
  storeId,
  onAddToCart,
  theme,
  title = 'New Arrivals',
  subtitle,
  showTabs = true,
  showViewAll = true,
  maxProducts = 8
}: PortoProductGridProps) {
  const [activeTab, setActiveTab] = useState('all');
  const [hoveredProduct, setHoveredProduct] = useState<string | null>(null);
  const { wishlistItems, toggleWishlist, isInWishlist } = useWishlist();

  const tabs = [
    { id: 'all', label: 'Show All' },
    ...categories.slice(0, 5).map(cat => ({ id: cat.id, label: cat.name }))
  ];

  const filteredProducts = activeTab === 'all' 
    ? products.slice(0, maxProducts)
    : products.filter(p => p.category_id === activeTab).slice(0, maxProducts);

  const handleWishlist = async (product: Product, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await toggleWishlist(product.id, storeId);
  };

  const handleQuickAdd = (product: Product, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onAddToCart({
      id: product.id,
      name: product.name,
      price: product.appliedPrice?.finalPrice || product.price,
      images: product.images,
      slug: product.slug
    }, 1);
    toast.success('Added to cart');
  };

  return (
    <section className="py-12 md:py-16">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
          <div>
            {subtitle && (
              <p className="text-primary text-sm font-medium uppercase tracking-wider mb-2">
                {subtitle}
              </p>
            )}
            <h2 
              className="text-2xl md:text-3xl font-bold text-foreground"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {title}
            </h2>
          </div>
          
          {showViewAll && (
            <Link 
              to={`/store/${storeSlug}/products`}
              className="text-sm font-medium text-foreground hover:text-primary transition-colors flex items-center gap-1"
            >
              All Products
              <ChevronRight className="h-4 w-4" />
            </Link>
          )}
        </div>

        {/* Tabs */}
        {showTabs && tabs.length > 1 && (
          <div className="flex flex-wrap gap-2 mb-8 border-b border-border">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-3 text-sm font-medium transition-colors relative ${
                  activeTab === tab.id 
                    ? 'text-foreground' 
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <motion.div 
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
                    layoutId="activeTab"
                  />
                )}
              </button>
            ))}
          </div>
        )}

        {/* Product Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          <AnimatePresence mode="popLayout">
            {filteredProducts.map((product, index) => {
              const isProductInWishlist = isInWishlist(product.id);
              const hasDiscount = product.appliedPrice?.hasDiscount || (product.compare_at_price && product.compare_at_price > product.price);
              const finalPrice = product.appliedPrice?.finalPrice || product.price;
              const originalPrice = product.appliedPrice?.originalPrice || product.compare_at_price || product.price;
              
              return (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  layout
                >
                  <Link
                    to={`/store/${storeSlug}/product/${product.slug}`}
                    className="group block"
                    onMouseEnter={() => setHoveredProduct(product.id)}
                    onMouseLeave={() => setHoveredProduct(null)}
                  >
                    {/* Product Image */}
                    <div className="relative aspect-[3/4] bg-muted overflow-hidden mb-4">
                      <img 
                        src={product.images[0] || '/placeholder.svg'} 
                        alt={product.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      
                      {/* Second Image on Hover */}
                      {product.images[1] && (
                        <img 
                          src={product.images[1]} 
                          alt={product.name}
                          className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                        />
                      )}

                      {/* Discount Badge */}
                      {hasDiscount && (
                        <div className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1">
                          -{product.appliedPrice?.discountPercentage || Math.round((1 - finalPrice / originalPrice) * 100)}%
                        </div>
                      )}

                      {/* Action Buttons */}
                      <div className="absolute top-3 right-3 flex flex-col gap-2">
                        <motion.button
                          onClick={(e) => handleWishlist(product, e)}
                          className={`w-9 h-9 rounded-full flex items-center justify-center shadow-lg transition-all ${
                            isProductInWishlist 
                              ? 'bg-red-500 text-white' 
                              : 'bg-white text-foreground opacity-0 group-hover:opacity-100'
                          }`}
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          <Heart className={`h-4 w-4 ${isProductInWishlist ? 'fill-current' : ''}`} />
                        </motion.button>
                      </div>

                      {/* Quick Actions Bar */}
                      <motion.div 
                        className="absolute bottom-0 left-0 right-0 bg-white/95 py-3 px-4 flex items-center justify-center gap-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300"
                      >
                        <button
                          onClick={(e) => handleQuickAdd(product, e)}
                          className="text-sm font-medium text-foreground hover:text-primary transition-colors flex items-center gap-2"
                        >
                          <ShoppingBag className="h-4 w-4" />
                          Add to Cart
                        </button>
                      </motion.div>
                    </div>

                    {/* Product Info */}
                    <div className="space-y-2">
                      {/* Rating */}
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                        ))}
                        <span className="text-xs text-muted-foreground ml-1">5.00</span>
                      </div>

                      {/* Product Name */}
                      <h3 className="text-sm font-medium text-foreground group-hover:text-primary transition-colors line-clamp-2">
                        {product.name}
                      </h3>

                      {/* Price */}
                      <div className="flex items-center gap-2">
                        <span className="text-base font-semibold text-foreground">
                          ${finalPrice.toFixed(2)}
                        </span>
                        {hasDiscount && (
                          <span className="text-sm text-muted-foreground line-through">
                            ${originalPrice.toFixed(2)}
                          </span>
                        )}
                      </div>

                      {/* Color Swatches */}
                      <div className="flex items-center gap-1.5 pt-1">
                        <span className="w-4 h-4 rounded-full bg-black border-2 border-border cursor-pointer" />
                        <span className="w-4 h-4 rounded-full bg-red-500 border-2 border-transparent cursor-pointer" />
                        <span className="w-4 h-4 rounded-full bg-white border-2 border-border cursor-pointer" />
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
