// Fashion Product Card - Minimal Zara-style
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Product } from '@/themes/types';
import { Button } from '@/components/ui/button';
import { Heart, ShoppingBag } from 'lucide-react';
import { useCart } from '@/hooks/useCart';
import { cn } from '@/lib/utils';

interface FashionProductCardProps {
  product: Product;
  storeSlug: string;
}

export function FashionProductCard({ product, storeSlug }: FashionProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const { addToCart } = useCart();

  const mainImage = product.images[0] || '/placeholder.svg';
  const hoverImage = product.images[1] || mainImage;
  const hasDiscount = product.compareAtPrice && product.compareAtPrice > product.price;
  const discountPercent = hasDiscount 
    ? Math.round((1 - product.price / product.compareAtPrice!) * 100)
    : 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: mainImage,
    });
  };

  return (
    <div 
      className="group relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link to={`/store/${storeSlug}/product/${product.slug}`}>
        {/* Image Container */}
        <div className="relative aspect-[3/4] overflow-hidden bg-muted mb-3">
          {/* Main Image */}
          <img
            src={mainImage}
            alt={product.name}
            className={cn(
              "absolute inset-0 w-full h-full object-cover transition-opacity duration-300",
              isHovered ? "opacity-0" : "opacity-100"
            )}
          />
          {/* Hover Image */}
          <img
            src={hoverImage}
            alt={product.name}
            className={cn(
              "absolute inset-0 w-full h-full object-cover transition-opacity duration-300",
              isHovered ? "opacity-100" : "opacity-0"
            )}
          />

          {/* Discount Badge */}
          {hasDiscount && (
            <span className="absolute top-2 left-2 bg-destructive text-destructive-foreground text-xs px-2 py-1 font-medium">
              -{discountPercent}%
            </span>
          )}

          {/* Quick Actions - Appear on Hover */}
          <div className={cn(
            "absolute bottom-0 left-0 right-0 p-3 flex gap-2 transition-all duration-300",
            isHovered ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          )}>
            <Button
              size="sm"
              className="flex-1 bg-background text-foreground hover:bg-background/90 rounded-none text-xs h-9"
              onClick={handleAddToCart}
            >
              <ShoppingBag className="h-4 w-4 mr-1" />
              Add to Bag
            </Button>
          </div>

          {/* Wishlist Button */}
          <button
            onClick={(e) => {
              e.preventDefault();
              setIsWishlisted(!isWishlisted);
            }}
            className={cn(
              "absolute top-2 right-2 p-2 transition-all",
              isHovered || isWishlisted ? "opacity-100" : "opacity-0"
            )}
          >
            <Heart 
              className={cn(
                "h-5 w-5 transition-colors",
                isWishlisted ? "fill-destructive text-destructive" : "text-foreground"
              )} 
            />
          </button>
        </div>

        {/* Product Info */}
        <div className="space-y-1">
          <h3 className="text-sm font-medium line-clamp-1 group-hover:underline">
            {product.name}
          </h3>
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold">
              ${product.price.toFixed(2)}
            </span>
            {hasDiscount && (
              <span className="text-sm text-muted-foreground line-through">
                ${product.compareAtPrice!.toFixed(2)}
              </span>
            )}
          </div>
        </div>
      </Link>
    </div>
  );
}
