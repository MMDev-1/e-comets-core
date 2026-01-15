import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Eye, Check, Star } from 'lucide-react';
import { ThemeConfig } from '@/lib/themes';
import { useWishlist } from '@/hooks/useWishlist';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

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

export interface ModernProductCardProps {
  product: Product;
  storeSlug: string;
  storeId: string;
  onAddToCart: (product: any) => void;
  theme: ThemeConfig;
  index?: number;
}

export function ModernProductCard({ 
  product, 
  storeSlug, 
  storeId, 
  onAddToCart, 
  theme,
  index = 0 
}: ModernProductCardProps) {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const [isHovered, setIsHovered] = useState(false);
  const [isAdded, setIsAdded] = useState(false);
  const [imageIndex, setImageIndex] = useState(0);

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

  const discount = product.compare_at_price && product.compare_at_price > product.price
    ? Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)
    : null;

  // Swap image on hover if multiple images exist
  const displayImage = isHovered && product.images[1] ? product.images[1] : product.images[0];

  return (
    <motion.div
      className="group relative"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      onMouseEnter={() => {
        setIsHovered(true);
        if (product.images.length > 1) setImageIndex(1);
      }}
      onMouseLeave={() => {
        setIsHovered(false);
        setImageIndex(0);
      }}
    >
      <Link to={`/store/${storeSlug}/product/${product.slug}`} className="block">
        {/* Image Container */}
        <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-muted mb-3">
          {/* Product Image */}
          <img
            src={displayImage || '/placeholder.svg'}
            alt={product.name}
            className="w-full h-full object-cover transition-all duration-500 ease-out group-hover:scale-105"
            loading="lazy"
          />

          {/* Gradient Overlay on Hover */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          {/* Discount Badge */}
          {discount && (
            <motion.div 
              className="absolute top-3 left-3 px-2.5 py-1 bg-destructive text-destructive-foreground text-[10px] font-bold uppercase tracking-wider rounded-full"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
            >
              -{discount}%
            </motion.div>
          )}

          {/* Featured Badge */}
          {product.is_featured && !discount && (
            <div className="absolute top-3 left-3 px-2.5 py-1 bg-primary text-primary-foreground text-[10px] font-medium uppercase tracking-wider rounded-full flex items-center gap-1">
              <Star className="h-3 w-3 fill-current" />
              Featured
            </div>
          )}

          {/* Quick Actions - Always visible on mobile, hover on desktop */}
          <div className="absolute top-3 right-3 flex flex-col gap-2">
            <motion.button
              onClick={handleWishlistToggle}
              className={`h-9 w-9 rounded-full backdrop-blur-md flex items-center justify-center shadow-lg transition-all ${
                inWishlist 
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-white/90 text-foreground hover:bg-white'
              }`}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <Heart className={`h-4 w-4 ${inWishlist ? 'fill-current' : ''}`} />
            </motion.button>
          </div>

          {/* Add to Cart Button - Slides up on hover */}
          <motion.div 
            className="absolute bottom-3 left-3 right-3"
            initial={{ opacity: 0, y: 20 }}
            animate={{ 
              opacity: isHovered ? 1 : 0, 
              y: isHovered ? 0 : 20 
            }}
            transition={{ duration: 0.2 }}
          >
            <button
              onClick={handleAddToCart}
              className={`w-full h-11 rounded-lg font-medium text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                isAdded 
                  ? 'bg-green-500 text-white' 
                  : 'bg-white text-foreground hover:bg-foreground hover:text-background'
              }`}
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

          {/* Image Dots - Show if multiple images */}
          {product.images.length > 1 && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
              {product.images.slice(0, 4).map((_, idx) => (
                <button
                  key={idx}
                  onClick={(e) => {
                    e.preventDefault();
                    setImageIndex(idx);
                  }}
                  className={`h-1.5 rounded-full transition-all ${
                    imageIndex === idx ? 'w-4 bg-white' : 'w-1.5 bg-white/60'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-1">
          <h3 className="text-sm font-medium text-foreground line-clamp-1 group-hover:text-primary transition-colors">
            {product.name}
          </h3>
          
          {product.short_description && (
            <p className="text-xs text-muted-foreground line-clamp-1">
              {product.short_description}
            </p>
          )}
          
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
