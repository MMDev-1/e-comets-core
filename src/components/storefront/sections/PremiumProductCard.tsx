import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Eye, Check, Star, Maximize2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWishlist } from '@/hooks/useWishlist';
import { MerchantThemeConfig } from '@/lib/themeConfig';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface Product {
  id: string;
  name: string;
  slug: string;
  short_description: string | null;
  price: number;
  compare_at_price: number | null;
  images: string[];
  is_featured: boolean;
  colors?: string[];
  sizes?: string[];
  rating?: number;
  reviewCount?: number;
}

interface PremiumProductCardProps {
  product: Product;
  storeSlug: string;
  storeId: string;
  onAddToCart: (product: any) => void;
  onQuickView?: (product: Product) => void;
  themeConfig?: MerchantThemeConfig;
  index?: number;
}

export function PremiumProductCard({ 
  product, 
  storeSlug, 
  storeId, 
  onAddToCart,
  onQuickView,
  themeConfig,
  index = 0 
}: PremiumProductCardProps) {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const [isHovered, setIsHovered] = useState(false);
  const [isAdded, setIsAdded] = useState(false);
  const [selectedColor, setSelectedColor] = useState(0);
  const [imageIndex, setImageIndex] = useState(0);

  const cardConfig = themeConfig?.productCard;
  const cardStyle = cardConfig?.style || 'minimal';
  const hoverEffect = cardConfig?.hoverEffect || 'swap';
  const showQuickView = cardConfig?.showQuickView !== false;
  const showWishlist = cardConfig?.showWishlist !== false;
  const showRating = cardConfig?.showRating || false;
  const showSwatches = cardConfig?.showColorSwatches || false;
  const showAddToCart = cardConfig?.showAddToCart !== false;

  const inWishlist = isInWishlist(product.id);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onAddToCart({ 
      id: product.id, 
      name: product.name, 
      price: product.price, 
      image: product.images[0] || '' 
    });
    setIsAdded(true);
    toast.success('Added to bag');
    setTimeout(() => setIsAdded(false), 2000);
  };

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id, storeId);
  };

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onQuickView?.(product);
  };

  const discount = product.compare_at_price && product.compare_at_price > product.price
    ? Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)
    : null;

  // Get display image based on hover effect
  const getDisplayImage = () => {
    if (hoverEffect === 'swap' && isHovered && product.images[1]) {
      return product.images[1];
    }
    return product.images[imageIndex] || '/placeholder.svg';
  };

  const imageRatioClasses = {
    '1:1': 'aspect-square',
    '3:4': 'aspect-[3/4]',
    '4:5': 'aspect-[4/5]',
    '2:3': 'aspect-[2/3]',
    '16:9': 'aspect-video',
  };

  const aspectRatio = cardConfig?.imageRatio || '3:4';

  return (
    <motion.div
      className="group relative"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => { setIsHovered(false); setImageIndex(0); }}
    >
      <Link to={`/store/${storeSlug}/product/${product.slug}`} className="block">
        {/* Image Container */}
        <div className={cn(
          'relative overflow-hidden bg-muted mb-4',
          imageRatioClasses[aspectRatio as keyof typeof imageRatioClasses],
          themeConfig?.layout.borderRadius === 'none' ? 'rounded-none' : 'rounded-lg'
        )}>
          {/* Product Image */}
          <motion.img
            src={getDisplayImage()}
            alt={product.name}
            className={cn(
              'w-full h-full object-cover transition-all duration-700',
              hoverEffect === 'zoom' && isHovered && 'scale-110',
              hoverEffect === 'fade' && 'group-hover:opacity-90'
            )}
            loading="lazy"
          />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-2">
            {discount && (
              <span className="px-2.5 py-1 bg-destructive text-destructive-foreground text-[10px] font-bold uppercase tracking-wider rounded-sm">
                -{discount}%
              </span>
            )}
            {product.is_featured && !discount && (
              <span className="px-2.5 py-1 bg-foreground text-background text-[10px] font-medium uppercase tracking-wider rounded-sm">
                New
              </span>
            )}
          </div>

          {/* Quick Actions */}
          <AnimatePresence>
            {isHovered && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute top-3 right-3 flex flex-col gap-2"
              >
                {showWishlist && (
                  <button
                    onClick={handleWishlistToggle}
                    className={cn(
                      'h-10 w-10 rounded-full flex items-center justify-center shadow-lg transition-all',
                      inWishlist 
                        ? 'bg-primary text-primary-foreground' 
                        : 'bg-white text-foreground hover:bg-primary hover:text-primary-foreground'
                    )}
                  >
                    <Heart className={cn('h-4 w-4', inWishlist && 'fill-current')} />
                  </button>
                )}
                
                {showQuickView && onQuickView && (
                  <button
                    onClick={handleQuickView}
                    className="h-10 w-10 rounded-full bg-white text-foreground flex items-center justify-center shadow-lg hover:bg-primary hover:text-primary-foreground transition-all"
                  >
                    <Maximize2 className="h-4 w-4" />
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Add to Cart Button */}
          {showAddToCart && (
            <AnimatePresence>
              {isHovered && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                  className="absolute bottom-3 left-3 right-3"
                >
                  <button
                    onClick={handleAddToCart}
                    className={cn(
                      'w-full h-12 rounded-sm font-medium text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all',
                      isAdded 
                        ? 'bg-green-600 text-white' 
                        : 'bg-foreground text-background hover:bg-primary'
                    )}
                  >
                    {isAdded ? (
                      <>
                        <Check className="h-4 w-4" />
                        Added
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="h-4 w-4" />
                        Add to Bag
                      </>
                    )}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          )}

          {/* Image Navigation Dots */}
          {product.images.length > 1 && (
            <div className={cn(
              'absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 transition-opacity',
              isHovered && showAddToCart ? 'opacity-0' : 'opacity-100'
            )}>
              {product.images.slice(0, 5).map((_, idx) => (
                <button
                  key={idx}
                  onClick={(e) => { e.preventDefault(); setImageIndex(idx); }}
                  className={cn(
                    'h-1.5 rounded-full transition-all',
                    idx === imageIndex ? 'w-4 bg-foreground' : 'w-1.5 bg-foreground/40'
                  )}
                />
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-2">
          {/* Color Swatches */}
          {showSwatches && product.colors && product.colors.length > 0 && (
            <div className="flex gap-1.5 mb-2">
              {product.colors.slice(0, 5).map((color, idx) => (
                <button
                  key={idx}
                  onClick={(e) => { e.preventDefault(); setSelectedColor(idx); }}
                  className={cn(
                    'h-4 w-4 rounded-full border-2 transition-all',
                    selectedColor === idx ? 'border-foreground scale-110' : 'border-transparent'
                  )}
                  style={{ backgroundColor: color }}
                />
              ))}
              {product.colors.length > 5 && (
                <span className="text-xs text-muted-foreground">+{product.colors.length - 5}</span>
              )}
            </div>
          )}

          {/* Rating */}
          {showRating && product.rating && (
            <div className="flex items-center gap-1">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    className={cn(
                      'h-3 w-3',
                      i < Math.floor(product.rating!) ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30'
                    )} 
                  />
                ))}
              </div>
              {product.reviewCount && (
                <span className="text-xs text-muted-foreground">({product.reviewCount})</span>
              )}
            </div>
          )}

          {/* Name */}
          <h3 className="text-sm font-medium text-foreground line-clamp-2 group-hover:text-primary transition-colors">
            {product.name}
          </h3>
          
          {/* Price */}
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-foreground">
              ${product.price.toFixed(2)}
            </span>
            {product.compare_at_price && product.compare_at_price > product.price && (
              <span className="text-xs text-muted-foreground line-through">
                ${product.compare_at_price.toFixed(2)}
              </span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
