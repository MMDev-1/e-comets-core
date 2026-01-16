// V2 Product Detail Page Template
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Heart,
  Share2,
  Minus,
  Plus,
  ShoppingCart,
  Check,
  ChevronLeft,
  ChevronRight,
  Star,
  Truck,
  RotateCcw,
  ShieldCheck,
  ZoomIn,
} from 'lucide-react';
import {
  V2Header,
  V2Footer,
  V2Breadcrumbs,
  V2ProductCarousel,
  V2TrustBadges,
} from '@/components/storefront/v2';
import { V2ProductCardProps } from '../V2ProductCard';
import { Category } from '../V2CategoryGrid';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export interface ProductVariant {
  id: string;
  name: string;
  options: Record<string, string>;
  price?: number;
  compareAtPrice?: number;
  image?: string;
  inStock?: boolean;
  quantity?: number;
}

export interface ProductOption {
  name: string;
  values: string[];
  type?: 'select' | 'color' | 'size';
}

export interface ProductReview {
  id: string;
  author: string;
  avatar?: string;
  rating: number;
  title?: string;
  content: string;
  date: string;
  helpful?: number;
  verified?: boolean;
}

export interface V2ProductPageProps {
  store: {
    name: string;
    logo?: string;
  };
  categories: Category[];
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    compareAtPrice?: number;
    description?: string;
    shortDescription?: string;
    images: string[];
    rating?: number;
    reviewCount?: number;
    sku?: string;
    barcode?: string;
    weight?: number;
    inStock?: boolean;
    quantity?: number;
    variants?: ProductVariant[];
    options?: ProductOption[];
    specifications?: Record<string, string>;
    features?: string[];
    tags?: string[];
  };
  reviews?: ProductReview[];
  relatedProducts?: Omit<V2ProductCardProps, 'onQuickView' | 'onAddToWishlist' | 'onAddToCart'>[];
  recentlyViewed?: Omit<V2ProductCardProps, 'onQuickView' | 'onAddToWishlist' | 'onAddToCart'>[];
  cartItemCount?: number;
  wishlistCount?: number;
  isWishlisted?: boolean;
  onAddToCart?: (productId: string, variantId?: string, quantity?: number) => void;
  onAddToWishlist?: (productId: string) => void;
  onShare?: () => void;
}

export function V2ProductPage({
  store,
  categories,
  product,
  reviews = [],
  relatedProducts = [],
  recentlyViewed = [],
  cartItemCount = 0,
  wishlistCount = 0,
  isWishlisted = false,
  onAddToCart,
  onAddToWishlist,
  onShare,
}: V2ProductPageProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [isZoomed, setIsZoomed] = useState(false);

  const discount = product.compareAtPrice
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0;

  const handleOptionChange = (optionName: string, value: string) => {
    setSelectedOptions((prev) => ({ ...prev, [optionName]: value }));
  };

  const getSelectedVariant = (): ProductVariant | null => {
    if (!product.variants?.length || !product.options?.length) return null;
    return (
      product.variants.find((variant) =>
        Object.entries(selectedOptions).every(
          ([key, value]) => variant.options[key] === value
        )
      ) || null
    );
  };

  const selectedVariant = getSelectedVariant();
  const currentPrice = selectedVariant?.price ?? product.price;
  const currentCompareAtPrice = selectedVariant?.compareAtPrice ?? product.compareAtPrice;
  const isInStock = selectedVariant?.inStock ?? product.inStock ?? true;
  const stockQuantity = selectedVariant?.quantity ?? product.quantity;

  // Update image when variant changes
  React.useEffect(() => {
    if (selectedVariant?.image) {
      const variantImageIndex = product.images.indexOf(selectedVariant.image);
      if (variantImageIndex !== -1) {
        setCurrentImageIndex(variantImageIndex);
      }
    }
  }, [selectedVariant, product.images]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <V2Header
        storeName={store.name}
        logo={store.logo}
        navigation={categories.map(c => ({ id: c.id, label: c.name, href: `/categories/${c.slug}` }))}
        cartCount={cartItemCount}
        wishlistCount={wishlistCount}
      />

      <div className="container px-4 py-6">
        {/* Breadcrumbs */}
        <V2Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Products', href: '/products' },
            { label: product.name, href: `/products/${product.slug}` },
          ]}
        />

        {/* Product Section */}
        <div className="grid lg:grid-cols-2 gap-8 md:gap-12 mt-8">
          {/* Image Gallery */}
          <div className="space-y-4">
            {/* Main Image */}
            <div
              className="relative aspect-square rounded-lg overflow-hidden bg-muted cursor-zoom-in"
              onClick={() => setIsZoomed(true)}
            >
              <AnimatePresence mode="wait">
                <motion.img
                  key={currentImageIndex}
                  src={product.images[currentImageIndex] || '/placeholder.svg'}
                  alt={product.name}
                  className="w-full h-full object-cover"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                />
              </AnimatePresence>

              {/* Zoom Icon */}
              <div className="absolute top-4 right-4 p-2 bg-white/80 rounded-full">
                <ZoomIn className="h-5 w-5 text-foreground" />
              </div>

              {/* Navigation Arrows */}
              {product.images.length > 1 && (
                <>
                  <Button
                    size="icon"
                    variant="secondary"
                    className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full"
                    onClick={(e) => {
                      e.stopPropagation();
                      setCurrentImageIndex((prev) =>
                        prev === 0 ? product.images.length - 1 : prev - 1
                      );
                    }}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="secondary"
                    className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full"
                    onClick={(e) => {
                      e.stopPropagation();
                      setCurrentImageIndex((prev) =>
                        prev === product.images.length - 1 ? 0 : prev + 1
                      );
                    }}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </>
              )}

              {/* Discount Badge */}
              {discount > 0 && (
                <Badge className="absolute top-4 left-4 bg-destructive text-destructive-foreground">
                  -{discount}%
                </Badge>
              )}
            </div>

            {/* Thumbnails */}
            {product.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {product.images.map((image, idx) => (
                  <button
                    key={idx}
                    className={cn(
                      'w-20 h-20 flex-shrink-0 rounded-md overflow-hidden border-2 transition-all',
                      currentImageIndex === idx
                        ? 'border-primary'
                        : 'border-transparent hover:border-muted-foreground/50'
                    )}
                    onClick={() => setCurrentImageIndex(idx)}
                  >
                    <img
                      src={image}
                      alt={`${product.name} ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            {/* Rating */}
            {product.rating !== undefined && (
              <div className="flex items-center gap-2">
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={cn(
                        'h-4 w-4',
                        star <= product.rating!
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-muted-foreground'
                      )}
                    />
                  ))}
                </div>
                <span className="text-sm text-muted-foreground">
                  {product.rating} ({product.reviewCount} reviews)
                </span>
              </div>
            )}

            {/* Title */}
            <h1 className="text-3xl md:text-4xl font-bold text-foreground">{product.name}</h1>

            {/* Price */}
            <div className="flex items-center gap-4">
              <span className="text-3xl font-bold text-primary">${currentPrice.toFixed(2)}</span>
              {currentCompareAtPrice && currentCompareAtPrice > currentPrice && (
                <span className="text-xl text-muted-foreground line-through">
                  ${currentCompareAtPrice.toFixed(2)}
                </span>
              )}
              {discount > 0 && (
                <Badge variant="destructive">Save {discount}%</Badge>
              )}
            </div>

            {/* Short Description */}
            {product.shortDescription && (
              <p className="text-muted-foreground">{product.shortDescription}</p>
            )}

            {/* Options */}
            {product.options?.map((option) => (
              <div key={option.name} className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  {option.name}: <span className="text-primary">{selectedOptions[option.name]}</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {option.type === 'color' ? (
                    option.values.map((value) => (
                      <button
                        key={value}
                        className={cn(
                          'w-10 h-10 rounded-full border-2 transition-all',
                          selectedOptions[option.name] === value
                            ? 'border-primary ring-2 ring-primary/20'
                            : 'border-border hover:border-primary/50'
                        )}
                        style={{ backgroundColor: value }}
                        onClick={() => handleOptionChange(option.name, value)}
                        title={value}
                      />
                    ))
                  ) : (
                    option.values.map((value) => (
                      <Button
                        key={value}
                        variant={selectedOptions[option.name] === value ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => handleOptionChange(option.name, value)}
                      >
                        {value}
                      </Button>
                    ))
                  )}
                </div>
              </div>
            ))}

            {/* Quantity & Add to Cart */}
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center border border-border rounded-md">
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-12 w-12 rounded-r-none"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="w-12 text-center text-foreground font-medium">{quantity}</span>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-12 w-12 rounded-l-none"
                  onClick={() => setQuantity((q) => Math.min(stockQuantity || 99, q + 1))}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              <Button
                size="lg"
                className="flex-1"
                disabled={!isInStock}
                onClick={() => onAddToCart?.(product.id, selectedVariant?.id, quantity)}
              >
                <ShoppingCart className="h-5 w-5 mr-2" />
                {isInStock ? 'Add to Cart' : 'Out of Stock'}
              </Button>

              <Button
                size="icon"
                variant="outline"
                className="h-12 w-12"
                onClick={() => onAddToWishlist?.(product.id)}
              >
                <Heart className={cn('h-5 w-5', isWishlisted && 'fill-red-500 text-red-500')} />
              </Button>

              <Button size="icon" variant="outline" className="h-12 w-12" onClick={onShare}>
                <Share2 className="h-5 w-5" />
              </Button>
            </div>

            {/* Stock Status */}
            {isInStock ? (
              <div className="flex items-center gap-2 text-green-600">
                <Check className="h-4 w-4" />
                <span className="text-sm font-medium">In Stock</span>
                {stockQuantity && stockQuantity < 10 && (
                  <span className="text-sm text-muted-foreground">
                    (Only {stockQuantity} left)
                  </span>
                )}
              </div>
            ) : (
              <div className="text-destructive text-sm font-medium">Out of Stock</div>
            )}

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-4 py-4 border-y border-border">
              <div className="flex items-center gap-2 text-sm">
                <Truck className="h-5 w-5 text-primary" />
                <span>Free Shipping</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <RotateCcw className="h-5 w-5 text-primary" />
                <span>30-Day Returns</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <ShieldCheck className="h-5 w-5 text-primary" />
                <span>Secure Payment</span>
              </div>
            </div>

            {/* SKU & Tags */}
            <div className="text-sm text-muted-foreground space-y-1">
              {product.sku && <p>SKU: {product.sku}</p>}
              {product.tags && product.tags.length > 0 && (
                <div className="flex items-center gap-2 flex-wrap">
                  <span>Tags:</span>
                  {product.tags.map((tag) => (
                    <a key={tag} href={`/tags/${tag}`} className="text-primary hover:underline">
                      {tag}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Product Tabs */}
        <Tabs defaultValue="description" className="mt-12">
          <TabsList className="w-full justify-start border-b rounded-none bg-transparent">
            <TabsTrigger value="description" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary">
              Description
            </TabsTrigger>
            {product.specifications && (
              <TabsTrigger value="specifications" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary">
                Specifications
              </TabsTrigger>
            )}
            <TabsTrigger value="reviews" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary">
              Reviews ({reviews.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="description" className="py-6">
            {product.description ? (
              <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: product.description }} />
            ) : (
              <p className="text-muted-foreground">No description available.</p>
            )}
            {product.features && product.features.length > 0 && (
              <div className="mt-6">
                <h3 className="font-semibold text-lg mb-4">Key Features</h3>
                <ul className="grid md:grid-cols-2 gap-2">
                  {product.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-primary" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </TabsContent>

          {product.specifications && (
            <TabsContent value="specifications" className="py-6">
              <table className="w-full">
                <tbody>
                  {Object.entries(product.specifications).map(([key, value], idx) => (
                    <tr key={key} className={idx % 2 === 0 ? 'bg-muted/50' : ''}>
                      <td className="py-3 px-4 font-medium text-foreground">{key}</td>
                      <td className="py-3 px-4 text-muted-foreground">{value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TabsContent>
          )}

          <TabsContent value="reviews" className="py-6">
            {reviews.length > 0 ? (
              <div className="space-y-6">
                {reviews.map((review) => (
                  <div key={review.id} className="border-b border-border pb-6">
                    <div className="flex items-start gap-4">
                      {review.avatar && (
                        <img
                          src={review.avatar}
                          alt={review.author}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      )}
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-foreground">{review.author}</p>
                            <div className="flex items-center gap-2">
                              <div className="flex">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <Star
                                    key={star}
                                    className={cn(
                                      'h-3 w-3',
                                      star <= review.rating
                                        ? 'fill-amber-400 text-amber-400'
                                        : 'text-muted-foreground'
                                    )}
                                  />
                                ))}
                              </div>
                              {review.verified && (
                                <Badge variant="secondary" className="text-xs">
                                  Verified Purchase
                                </Badge>
                              )}
                            </div>
                          </div>
                          <span className="text-sm text-muted-foreground">{review.date}</span>
                        </div>
                        {review.title && (
                          <h4 className="font-medium text-foreground mt-2">{review.title}</h4>
                        )}
                        <p className="text-muted-foreground mt-2">{review.content}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">No reviews yet. Be the first to review this product!</p>
            )}
          </TabsContent>
        </Tabs>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <V2ProductCarousel
            title="You May Also Like"
            products={relatedProducts}
            slidesToShow={4}
            showArrows
          />
        )}

        {/* Recently Viewed */}
        {recentlyViewed.length > 0 && (
          <V2ProductCarousel
            title="Recently Viewed"
            products={recentlyViewed}
            slidesToShow={4}
            showArrows
          />
        )}
      </div>

      {/* Trust Badges */}
      <V2TrustBadges layout="inline" backgroundColor="muted" />

      {/* Footer */}
      <V2Footer storeName={store.name} />
    </div>
  );
}
