// Premium Fashion Product Card - Enhanced version with hover effects, swatches, wishlist
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Product } from '@/themes/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCart } from '@/hooks/useCart';
import { Heart, ShoppingBag, Eye, Star } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FashionPremiumProductCardProps {
  product: Product;
  storeSlug: string;
  variant?: 'default' | 'compact' | 'featured';
  showQuickView?: boolean;
  onQuickView?: (product: Product) => void;
}

// Demo color swatches
const COLOR_SWATCHES = ['#000000', '#FFFFFF', '#8B4513', '#708090'];

export function FashionPremiumProductCard({ 
  product, 
  storeSlug,
  variant = 'default',
  showQuickView = true,
  onQuickView,
}: FashionPremiumProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [selectedColor, setSelectedColor] = useState(0);
  const { addToCart } = useCart();

  const mainImage = product.images[0] || '/placeholder.svg';
  const hoverImage = product.images[1] || mainImage;
  const hasDiscount = product.compareAtPrice && product.compareAtPrice > product.price;
  const discountPercent = hasDiscount ? Math.round((1 - product.price / product.compareAtPrice!) * 100) : 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: mainImage,
    });
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsWishlisted(!isWishlisted);
  };

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onQuickView?.(product);
  };

  if (variant === 'compact') {
    return (
      <Link 
        to={`/store/${storeSlug}/product/${product.slug}`}
        className="group block"
      >
        <div className="aspect-[3/4] bg-muted overflow-hidden rounded-lg mb-2">
          <img
            src={mainImage}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </div>
        <p className="text-sm line-clamp-1">{product.name}</p>
        <p className="text-sm font-semibold">${product.price.toFixed(2)}</p>
      </Link>
    );
  }

  return (
    <Link 
      to={`/store/${storeSlug}/product/${product.slug}`}
      className="group block"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Image Container */}
      <div className="relative aspect-[3/4] bg-muted overflow-hidden rounded-lg mb-4">
        {/* Primary Image */}
        <img
          src={mainImage}
          alt={product.name}
          className={cn(
            "absolute inset-0 w-full h-full object-cover transition-opacity duration-500",
            isHovered ? "opacity-0" : "opacity-100"
          )}
        />
        
        {/* Hover Image */}
        <img
          src={hoverImage}
          alt={product.name}
          className={cn(
            "absolute inset-0 w-full h-full object-cover transition-opacity duration-500",
            isHovered ? "opacity-100" : "opacity-0"
          )}
        />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-2 z-10">
          {hasDiscount && (
            <Badge className="bg-destructive text-destructive-foreground font-medium">
              -{discountPercent}%
            </Badge>
          )}
          {product.tags?.includes('new') && (
            <Badge variant="secondary">New</Badge>
          )}
          {product.tags?.includes('bestseller') && (
            <Badge className="bg-amber-500 text-white">Bestseller</Badge>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={handleWishlist}
          className={cn(
            "absolute top-3 right-3 p-2 rounded-full transition-all z-10",
            "bg-background/80 hover:bg-background shadow-sm",
            isWishlisted && "text-red-500"
          )}
        >
          <Heart className={cn("h-5 w-5", isWishlisted && "fill-current")} />
        </button>

        {/* Quick Actions - Visible on Hover */}
        <div 
          className={cn(
            "absolute inset-x-0 bottom-0 p-4 transition-all duration-300",
            isHovered ? "translate-y-0 opacity-100" : "translate-y-full opacity-0"
          )}
        >
          <div className="flex gap-2">
            <Button 
              className="flex-1"
              onClick={handleAddToCart}
            >
              <ShoppingBag className="h-4 w-4 mr-2" />
              Add to Bag
            </Button>
            {showQuickView && (
              <Button 
                variant="secondary"
                size="icon"
                onClick={handleQuickView}
              >
                <Eye className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        {/* Color Swatches on Hover */}
        <div 
          className={cn(
            "absolute bottom-16 left-4 right-4 flex items-center justify-center gap-2 transition-all duration-300",
            isHovered ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
          )}
        >
          {COLOR_SWATCHES.map((color, i) => (
            <button
              key={i}
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); setSelectedColor(i); }}
              className={cn(
                "w-6 h-6 rounded-full border-2 transition-transform hover:scale-110",
                selectedColor === i ? "border-primary scale-110" : "border-transparent"
              )}
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
      </div>

      {/* Product Info */}
      <div className="space-y-2">
        {/* Rating */}
        {product.rating && (
          <div className="flex items-center gap-1">
            {Array(5).fill(0).map((_, i) => (
              <Star 
                key={i} 
                className={cn(
                  "h-3 w-3",
                  i < Math.floor(product.rating!) ? "fill-primary text-primary" : "text-muted-foreground/40"
                )} 
              />
            ))}
            <span className="text-xs text-muted-foreground ml-1">
              ({product.reviewCount || 0})
            </span>
          </div>
        )}

        {/* Name */}
        <h3 className="font-medium line-clamp-2 group-hover:text-primary transition-colors">
          {product.name}
        </h3>

        {/* Price */}
        <div className="flex items-center gap-2">
          <span className="text-lg font-semibold">${product.price.toFixed(2)}</span>
          {hasDiscount && (
            <span className="text-sm text-muted-foreground line-through">
              ${product.compareAtPrice!.toFixed(2)}
            </span>
          )}
        </div>

        {/* Color Options Text */}
        <p className="text-xs text-muted-foreground">
          {COLOR_SWATCHES.length} colors available
        </p>
      </div>
    </Link>
  );
}
