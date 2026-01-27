// Category-Specific Product Card - Distinct Expression Per Theme
// Each theme category has purpose-built UX, NOT reskinned components

import { memo, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ThemeId } from '@/themes/types';
import { getThemeIdentity } from '@/themes/themeIdentity';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Heart, ShoppingBag, ShoppingCart, Check, Star, Eye, Plus, Zap, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ProductData {
  id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice?: number;
  images: string[];
  rating?: number;
  reviewCount?: number;
  tags?: string[];
  category?: string;
  specs?: string[];
  nutrition?: string;
  ageRange?: string;
}

interface CategoryProductCardProps {
  product: ProductData;
  storeSlug: string;
  themeId: ThemeId;
  onAddToCart?: (product: ProductData) => void;
  onWishlist?: (product: ProductData) => void;
  className?: string;
}

export const CategoryProductCard = memo(function CategoryProductCard({
  product,
  storeSlug,
  themeId,
  onAddToCart,
  onWishlist,
  className,
}: CategoryProductCardProps) {
  const identity = getThemeIdentity(themeId);
  
  // Render category-specific card
  switch (themeId) {
    case 'fashion':
      return <FashionProductCard product={product} storeSlug={storeSlug} onAddToCart={onAddToCart} onWishlist={onWishlist} className={className} />;
    case 'electronics':
      return <ElectronicsProductCard product={product} storeSlug={storeSlug} onAddToCart={onAddToCart} className={className} />;
    case 'cosmetics':
      return <CosmeticsProductCard product={product} storeSlug={storeSlug} onAddToCart={onAddToCart} onWishlist={onWishlist} className={className} />;
    case 'food':
      return <FoodProductCard product={product} storeSlug={storeSlug} onAddToCart={onAddToCart} className={className} />;
    case 'health':
      return <HealthProductCard product={product} storeSlug={storeSlug} onAddToCart={onAddToCart} className={className} />;
    case 'home':
      return <HomeProductCard product={product} storeSlug={storeSlug} onAddToCart={onAddToCart} onWishlist={onWishlist} className={className} />;
    case 'toys':
      return <ToysProductCard product={product} storeSlug={storeSlug} onAddToCart={onAddToCart} className={className} />;
    default:
      return <FashionProductCard product={product} storeSlug={storeSlug} onAddToCart={onAddToCart} onWishlist={onWishlist} className={className} />;
  }
});

// ============= FASHION - Editorial, Lifestyle, Image-Swap =============
function FashionProductCard({ product, storeSlug, onAddToCart, onWishlist, className }: Omit<CategoryProductCardProps, 'themeId'>) {
  const [isHovered, setIsHovered] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);

  const mainImage = imageError || !product.images?.[0] ? '/placeholder.svg' : product.images[0];
  const hoverImage = product.images?.[1] || mainImage;
  const hasDiscount = product.compareAtPrice && product.compareAtPrice > product.price;

  const handleAddToCart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onAddToCart?.(product);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  }, [onAddToCart, product]);

  const handleWishlist = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsWishlisted(prev => !prev);
    onWishlist?.(product);
  }, [onWishlist, product]);

  return (
    <div 
      className={cn('group relative', className)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link to={`/store/${storeSlug}/product/${product.slug}`} className="block">
        {/* Image - 3:4 Portrait, Image Swap on Hover */}
        <div className="relative aspect-[3/4] overflow-hidden bg-muted mb-4">
          <img
            src={mainImage}
            alt={product.name}
            loading="lazy"
            onError={() => setImageError(true)}
            className={cn(
              'absolute inset-0 w-full h-full object-cover transition-all duration-700',
              'group-hover:scale-105',
              isHovered && product.images?.length > 1 ? 'opacity-0' : 'opacity-100'
            )}
          />
          {product.images?.length > 1 && !imageError && (
            <img
              src={hoverImage}
              alt={product.name}
              loading="lazy"
              className={cn(
                'absolute inset-0 w-full h-full object-cover transition-opacity duration-700',
                isHovered ? 'opacity-100' : 'opacity-0'
              )}
            />
          )}

          {/* Minimal Badges */}
          {(hasDiscount || product.tags?.includes('New')) && (
            <div className="absolute top-3 left-3 flex flex-col gap-1">
              {product.tags?.includes('New') && (
                <span className="text-[10px] uppercase tracking-widest font-medium bg-foreground text-background px-2 py-1">
                  New
                </span>
              )}
              {hasDiscount && (
                <span className="text-[10px] uppercase tracking-widest font-medium bg-destructive text-destructive-foreground px-2 py-1">
                  Sale
                </span>
              )}
            </div>
          )}

          {/* Wishlist */}
          <button
            onClick={handleWishlist}
            className={cn(
              'absolute top-3 right-3 p-2 transition-all duration-300',
              isHovered || isWishlisted ? 'opacity-100' : 'opacity-0'
            )}
          >
            <Heart className={cn('h-5 w-5', isWishlisted ? 'fill-foreground' : '')} />
          </button>

          {/* Hover Add to Cart */}
          <div className={cn(
            'absolute bottom-0 left-0 right-0 p-4 transition-all duration-300',
            isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          )}>
            <Button
              onClick={handleAddToCart}
              disabled={addedToCart}
              className="w-full h-11 rounded-none text-xs uppercase tracking-widest font-medium"
            >
              {addedToCart ? 'Added' : 'Add to Bag'}
            </Button>
          </div>
        </div>

        {/* Product Info - Minimal, Clean */}
        <div className="space-y-1">
          <h3 className="text-sm font-normal tracking-wide line-clamp-1 group-hover:underline">
            {product.name}
          </h3>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">${product.price.toFixed(2)}</span>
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

// ============= ELECTRONICS - Data-Dense, Spec-Heavy, Rating-Forward =============
function ElectronicsProductCard({ product, storeSlug, onAddToCart, className }: Omit<CategoryProductCardProps, 'themeId' | 'onWishlist'>) {
  const [imageError, setImageError] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);

  const mainImage = imageError || !product.images?.[0] ? '/placeholder.svg' : product.images[0];
  const hasDiscount = product.compareAtPrice && product.compareAtPrice > product.price;
  const discountPercent = hasDiscount ? Math.round((1 - product.price / product.compareAtPrice!) * 100) : 0;

  const handleAddToCart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onAddToCart?.(product);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  }, [onAddToCart, product]);

  return (
    <Link to={`/store/${storeSlug}/product/${product.slug}`} className={cn('group block', className)}>
      <div className="border border-border rounded-lg overflow-hidden bg-card hover:shadow-lg transition-shadow">
        {/* Image - 4:3 Landscape, Product-Focused */}
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          <img
            src={mainImage}
            alt={product.name}
            loading="lazy"
            onError={() => setImageError(true)}
            className="absolute inset-0 w-full h-full object-contain p-4 group-hover:scale-105 transition-transform duration-300"
          />

          {/* Deal Badges */}
          {hasDiscount && (
            <div className="absolute top-2 left-2">
              <Badge className="bg-destructive text-destructive-foreground font-bold">
                -{discountPercent}%
              </Badge>
            </div>
          )}
          {product.tags?.includes('Bestseller') && (
            <div className="absolute top-2 right-2">
              <Badge className="bg-amber-500 text-white">
                <Zap className="h-3 w-3 mr-1" />
                Bestseller
              </Badge>
            </div>
          )}
        </div>

        {/* Product Info - Dense, Spec-Forward */}
        <div className="p-3 space-y-2">
          {/* Category */}
          {product.category && (
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
              {product.category}
            </p>
          )}

          {/* Title */}
          <h3 className="text-sm font-semibold leading-tight line-clamp-2 min-h-[2.5rem]">
            {product.name}
          </h3>

          {/* Rating - Prominent */}
          {product.rating && (
            <div className="flex items-center gap-1.5">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    className={cn(
                      'h-3.5 w-3.5',
                      i < Math.floor(product.rating!) 
                        ? 'fill-amber-400 text-amber-400' 
                        : 'fill-muted text-muted'
                    )} 
                  />
                ))}
              </div>
              <span className="text-xs text-muted-foreground">
                ({product.reviewCount?.toLocaleString() || 0})
              </span>
            </div>
          )}

          {/* Specs Preview */}
          {product.specs && product.specs.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {product.specs.slice(0, 2).map((spec, i) => (
                <span key={i} className="text-[10px] bg-muted px-1.5 py-0.5 rounded">
                  {spec}
                </span>
              ))}
            </div>
          )}

          {/* Price - Prominent */}
          <div className="flex items-baseline gap-2 pt-1">
            <span className="text-lg font-bold text-primary">
              ${product.price.toFixed(2)}
            </span>
            {hasDiscount && (
              <span className="text-sm text-muted-foreground line-through">
                ${product.compareAtPrice!.toFixed(2)}
              </span>
            )}
          </div>

          {/* Add to Cart Button */}
          <Button
            onClick={handleAddToCart}
            disabled={addedToCart}
            className="w-full h-9 mt-2 rounded-md text-sm font-semibold"
            variant={addedToCart ? "secondary" : "default"}
          >
            {addedToCart ? (
              <>
                <Check className="h-4 w-4 mr-1" />
                Added
              </>
            ) : (
              <>
                <ShoppingCart className="h-4 w-4 mr-1" />
                Add to Cart
              </>
            )}
          </Button>
        </div>
      </div>
    </Link>
  );
}

// ============= COSMETICS - Beauty-Focused, Rating + Swatches =============
function CosmeticsProductCard({ product, storeSlug, onAddToCart, onWishlist, className }: Omit<CategoryProductCardProps, 'themeId'>) {
  const [isHovered, setIsHovered] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);

  const mainImage = imageError || !product.images?.[0] ? '/placeholder.svg' : product.images[0];
  const hasDiscount = product.compareAtPrice && product.compareAtPrice > product.price;

  const handleAddToCart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onAddToCart?.(product);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  }, [onAddToCart, product]);

  const handleWishlist = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsWishlisted(prev => !prev);
    onWishlist?.(product);
  }, [onWishlist, product]);

  return (
    <div 
      className={cn('group relative', className)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link to={`/store/${storeSlug}/product/${product.slug}`} className="block">
        {/* Image - Square, Clean Background */}
        <div className="relative aspect-square overflow-hidden bg-secondary/30 rounded-xl mb-3">
          <img
            src={mainImage}
            alt={product.name}
            loading="lazy"
            onError={() => setImageError(true)}
            className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {product.tags?.includes('Bestseller') && (
              <Badge className="bg-primary text-primary-foreground rounded-full text-[10px] px-2">
                Bestseller
              </Badge>
            )}
            {hasDiscount && (
              <Badge className="bg-accent text-accent-foreground rounded-full text-[10px] px-2">
                Sale
              </Badge>
            )}
          </div>

          {/* Wishlist */}
          <button
            onClick={handleWishlist}
            className={cn(
              'absolute top-3 right-3 p-2 rounded-full bg-background/80 backdrop-blur-sm transition-all',
              isHovered || isWishlisted ? 'opacity-100 scale-100' : 'opacity-0 scale-90'
            )}
          >
            <Heart className={cn('h-4 w-4', isWishlisted ? 'fill-accent text-accent' : '')} />
          </button>

          {/* Quick View */}
          <button
            className={cn(
              'absolute bottom-3 right-3 p-2 rounded-full bg-background/80 backdrop-blur-sm transition-all',
              isHovered ? 'opacity-100 scale-100' : 'opacity-0 scale-90'
            )}
          >
            <Eye className="h-4 w-4" />
          </button>

          {/* Add to Bag */}
          <div className={cn(
            'absolute bottom-0 left-0 right-0 p-3 transition-all duration-300',
            isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          )}>
            <Button
              onClick={handleAddToCart}
              disabled={addedToCart}
              className="w-full h-10 rounded-full text-sm"
            >
              {addedToCart ? 'Added to Bag' : 'Add to Bag'}
            </Button>
          </div>
        </div>

        {/* Product Info */}
        <div className="space-y-1.5">
          {/* Category */}
          <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
            {product.category || 'Beauty'}
          </p>

          {/* Title */}
          <h3 className="text-sm font-medium line-clamp-2">
            {product.name}
          </h3>

          {/* Rating */}
          {product.rating && (
            <div className="flex items-center gap-1">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    className={cn(
                      'h-3 w-3',
                      i < Math.floor(product.rating!) 
                        ? 'fill-amber-400 text-amber-400' 
                        : 'fill-muted text-muted'
                    )} 
                  />
                ))}
              </div>
              <span className="text-[11px] text-muted-foreground">
                ({product.reviewCount?.toLocaleString() || 0})
              </span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold">${product.price.toFixed(2)}</span>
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

// ============= FOOD - Fast-Scan, Price-Forward, Quick Add =============
function FoodProductCard({ product, storeSlug, onAddToCart, className }: Omit<CategoryProductCardProps, 'themeId' | 'onWishlist'>) {
  const [imageError, setImageError] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);

  const mainImage = imageError || !product.images?.[0] ? '/placeholder.svg' : product.images[0];
  const hasDiscount = product.compareAtPrice && product.compareAtPrice > product.price;
  const discountPercent = hasDiscount ? Math.round((1 - product.price / product.compareAtPrice!) * 100) : 0;

  const handleAddToCart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onAddToCart?.(product);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 1500);
  }, [onAddToCart, product]);

  return (
    <Link to={`/store/${storeSlug}/product/${product.slug}`} className={cn('group block', className)}>
      <div className="relative">
        {/* Image - Square, Product Shot */}
        <div className="relative aspect-square overflow-hidden bg-muted rounded-xl mb-3">
          <img
            src={mainImage}
            alt={product.name}
            loading="lazy"
            onError={() => setImageError(true)}
            className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />

          {/* Discount Ribbon */}
          {hasDiscount && (
            <div className="absolute top-0 left-0 bg-destructive text-destructive-foreground px-3 py-1 text-xs font-bold rounded-br-lg">
              -{discountPercent}%
            </div>
          )}

          {/* Organic/Special Tags */}
          {product.tags?.includes('Organic') && (
            <div className="absolute top-2 right-2">
              <Badge className="bg-primary text-primary-foreground text-[10px]">
                Organic
              </Badge>
            </div>
          )}

          {/* Quick Add Button */}
          <button
            onClick={handleAddToCart}
            className={cn(
              'absolute bottom-2 right-2 p-2.5 rounded-full bg-primary text-primary-foreground shadow-lg transition-all',
              'hover:scale-110 active:scale-95',
              addedToCart && 'bg-green-600'
            )}
          >
            {addedToCart ? <Check className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
          </button>
        </div>

        {/* Product Info */}
        <div className="space-y-1">
          {/* Category */}
          <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
            {product.category}
          </p>

          {/* Title */}
          <h3 className="text-sm font-medium line-clamp-2 min-h-[2.5rem]">
            {product.name}
          </h3>

          {/* Nutrition Info */}
          {product.nutrition && (
            <p className="text-[10px] text-muted-foreground flex items-center gap-1">
              <Info className="h-3 w-3" />
              {product.nutrition}
            </p>
          )}

          {/* Rating */}
          {product.rating && (
            <div className="flex items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              <span className="text-xs font-medium">{product.rating}</span>
              <span className="text-[10px] text-muted-foreground">
                ({product.reviewCount})
              </span>
            </div>
          )}

          {/* Price - Prominent */}
          <div className="flex items-baseline gap-2 pt-0.5">
            <span className="text-base font-bold text-primary">
              ${product.price.toFixed(2)}
            </span>
            {hasDiscount && (
              <span className="text-sm text-muted-foreground line-through">
                ${product.compareAtPrice!.toFixed(2)}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

// ============= HEALTH/LUXURY - Minimal, Cinematic, Spacious =============
function HealthProductCard({ product, storeSlug, onAddToCart, className }: Omit<CategoryProductCardProps, 'themeId' | 'onWishlist'>) {
  const [isHovered, setIsHovered] = useState(false);
  const [imageError, setImageError] = useState(false);

  const mainImage = imageError || !product.images?.[0] ? '/placeholder.svg' : product.images[0];

  const handleAddToCart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onAddToCart?.(product);
  }, [onAddToCart, product]);

  return (
    <div 
      className={cn('group', className)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link to={`/store/${storeSlug}/product/${product.slug}`} className="block">
        {/* Image - 3:4 Portrait, Minimal Overlay */}
        <div className="relative aspect-[3/4] overflow-hidden mb-6">
          <img
            src={mainImage}
            alt={product.name}
            loading="lazy"
            onError={() => setImageError(true)}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-102"
          />

          {/* Subtle Hover Action */}
          <div className={cn(
            'absolute inset-0 bg-foreground/5 transition-opacity duration-500',
            isHovered ? 'opacity-100' : 'opacity-0'
          )} />

          <div className={cn(
            'absolute bottom-0 left-0 right-0 p-6 transition-all duration-500',
            isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          )}>
            <Button
              onClick={handleAddToCart}
              variant="outline"
              className="w-full h-12 rounded-none border-background text-background hover:bg-background hover:text-foreground text-xs uppercase tracking-[0.2em]"
            >
              Add to Collection
            </Button>
          </div>
        </div>

        {/* Product Info - Minimal, Elegant */}
        <div className="text-center space-y-2">
          <h3 className="text-xs font-light tracking-[0.15em] uppercase">
            {product.name}
          </h3>
          <p className="text-sm font-light tracking-wide">
            ${product.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </p>
        </div>
      </Link>
    </div>
  );
}

// ============= HOME - Room Context, Dimensions, Lifestyle =============
function HomeProductCard({ product, storeSlug, onAddToCart, onWishlist, className }: Omit<CategoryProductCardProps, 'themeId'>) {
  const [isHovered, setIsHovered] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);

  const mainImage = imageError || !product.images?.[0] ? '/placeholder.svg' : product.images[0];
  const hasDiscount = product.compareAtPrice && product.compareAtPrice > product.price;

  const handleAddToCart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onAddToCart?.(product);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  }, [onAddToCart, product]);

  const handleWishlist = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsWishlisted(prev => !prev);
    onWishlist?.(product);
  }, [onWishlist, product]);

  return (
    <div 
      className={cn('group', className)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link to={`/store/${storeSlug}/product/${product.slug}`} className="block">
        {/* Image - 4:3 Landscape, Room Context */}
        <div className="relative aspect-[4/3] overflow-hidden bg-muted rounded-lg mb-3">
          <img
            src={mainImage}
            alt={product.name}
            loading="lazy"
            onError={() => setImageError(true)}
            className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />

          {/* Badges */}
          {hasDiscount && (
            <div className="absolute top-3 left-3">
              <Badge className="bg-accent text-accent-foreground">
                Sale
              </Badge>
            </div>
          )}

          {/* Wishlist */}
          <button
            onClick={handleWishlist}
            className={cn(
              'absolute top-3 right-3 p-2 rounded-full bg-background/80 backdrop-blur-sm transition-all',
              isHovered || isWishlisted ? 'opacity-100' : 'opacity-0'
            )}
          >
            <Heart className={cn('h-4 w-4', isWishlisted ? 'fill-accent text-accent' : '')} />
          </button>

          {/* Quick View & Add to Cart */}
          <div className={cn(
            'absolute bottom-0 left-0 right-0 p-3 flex gap-2 transition-all duration-300',
            isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          )}>
            <Button
              onClick={handleAddToCart}
              disabled={addedToCart}
              className="flex-1 h-9 rounded-md text-sm"
            >
              {addedToCart ? 'Added' : 'Add to Cart'}
            </Button>
            <Button variant="secondary" size="icon" className="h-9 w-9 rounded-md">
              <Eye className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Product Info */}
        <div className="space-y-1.5">
          <h3 className="text-sm font-medium line-clamp-2">
            {product.name}
          </h3>

          {/* Rating */}
          {product.rating && (
            <div className="flex items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              <span className="text-xs font-medium">{product.rating}</span>
              <span className="text-[10px] text-muted-foreground">
                ({product.reviewCount})
              </span>
            </div>
          )}

          {/* Dimensions/Specs */}
          {product.specs && product.specs.length > 0 && (
            <p className="text-[11px] text-muted-foreground">
              {product.specs[0]}
            </p>
          )}

          {/* Price */}
          <div className="flex items-center gap-2">
            <span className="text-base font-semibold">${product.price.toFixed(2)}</span>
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

// ============= TOYS - Playful, Age-Badge, Colorful =============
function ToysProductCard({ product, storeSlug, onAddToCart, className }: Omit<CategoryProductCardProps, 'themeId' | 'onWishlist'>) {
  const [isHovered, setIsHovered] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);

  const mainImage = imageError || !product.images?.[0] ? '/placeholder.svg' : product.images[0];
  const hasDiscount = product.compareAtPrice && product.compareAtPrice > product.price;

  const handleAddToCart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onAddToCart?.(product);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  }, [onAddToCart, product]);

  return (
    <div 
      className={cn('group', className)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link to={`/store/${storeSlug}/product/${product.slug}`} className="block">
        {/* Image - Square, Playful */}
        <div className="relative aspect-square overflow-hidden bg-secondary/50 rounded-2xl mb-3">
          <img
            src={mainImage}
            alt={product.name}
            loading="lazy"
            onError={() => setImageError(true)}
            className={cn(
              'absolute inset-0 w-full h-full object-cover transition-all duration-300',
              isHovered && 'scale-110 rotate-1'
            )}
          />

          {/* Age Badge */}
          {product.ageRange && (
            <div className="absolute top-3 left-3">
              <Badge className="bg-primary text-primary-foreground rounded-full font-bold">
                {product.ageRange}
              </Badge>
            </div>
          )}

          {/* Sale Badge */}
          {hasDiscount && (
            <div className="absolute top-3 right-3">
              <Badge className="bg-accent text-accent-foreground rounded-full font-bold animate-bounce">
                Sale!
              </Badge>
            </div>
          )}

          {/* Add to Cart - Fun Animation */}
          <button
            onClick={handleAddToCart}
            className={cn(
              'absolute bottom-3 right-3 p-3 rounded-full shadow-lg transition-all',
              addedToCart 
                ? 'bg-green-500 text-white scale-110' 
                : 'bg-primary text-primary-foreground hover:scale-110',
              isHovered && 'animate-pulse'
            )}
          >
            {addedToCart ? <Check className="h-5 w-5" /> : <ShoppingBag className="h-5 w-5" />}
          </button>
        </div>

        {/* Product Info */}
        <div className="space-y-1.5">
          {/* Category */}
          <p className="text-[10px] uppercase tracking-wide text-primary font-bold">
            {product.category}
          </p>

          {/* Title */}
          <h3 className="text-sm font-bold line-clamp-2">
            {product.name}
          </h3>

          {/* Rating */}
          {product.rating && (
            <div className="flex items-center gap-1">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    className={cn(
                      'h-3.5 w-3.5',
                      i < Math.floor(product.rating!) 
                        ? 'fill-amber-400 text-amber-400' 
                        : 'fill-muted text-muted'
                    )} 
                  />
                ))}
              </div>
              <span className="text-xs">({product.reviewCount})</span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-primary">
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
