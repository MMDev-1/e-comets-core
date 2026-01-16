// V2 Jewelry Showcase - Luxury jewelry display with 360° view and details
import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import {
  Gem,
  Ruler,
  Award,
  ShieldCheck,
  Heart,
  Share2,
  RotateCw,
  ZoomIn,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  Info,
  Sparkles,
} from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface JewelrySpecs {
  material: string;
  gemstone?: string;
  caratWeight?: string;
  clarity?: string;
  color?: string;
  cut?: string;
  dimensions?: string;
  weight?: string;
  certification?: string;
}

interface JewelryItem {
  id: string;
  name: string;
  collection?: string;
  price: number;
  compareAtPrice?: number;
  images: string[];
  image360?: string[];
  specs: JewelrySpecs;
  description?: string;
  slug: string;
  inStock?: boolean;
  isNew?: boolean;
  isBestseller?: boolean;
}

export interface V2JewelryShowcaseProps {
  title?: string;
  subtitle?: string;
  items: JewelryItem[];
  layout?: 'single' | 'grid' | 'masonry';
  show360View?: boolean;
  showSpecs?: boolean;
  showCertification?: boolean;
  onAddToCart?: (productId: string) => void;
  onAddToWishlist?: (productId: string) => void;
  className?: string;
}

const defaultItems: JewelryItem[] = [
  {
    id: '1',
    name: 'Eternal Diamond Solitaire',
    collection: 'Timeless Collection',
    price: 4999,
    compareAtPrice: 5999,
    images: [
      'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600',
      'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?w=600',
      'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=600',
    ],
    specs: {
      material: '18K White Gold',
      gemstone: 'Natural Diamond',
      caratWeight: '1.5 ct',
      clarity: 'VS1',
      color: 'F',
      cut: 'Excellent',
      dimensions: '6.5mm diameter',
      certification: 'GIA Certified',
    },
    description: 'A stunning solitaire ring featuring a brilliant-cut diamond set in polished 18K white gold.',
    slug: 'eternal-diamond-solitaire',
    inStock: true,
    isBestseller: true,
  },
  {
    id: '2',
    name: 'Sapphire Halo Pendant',
    collection: 'Royal Collection',
    price: 2499,
    images: [
      'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600',
      'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=600',
    ],
    specs: {
      material: '14K Yellow Gold',
      gemstone: 'Blue Sapphire',
      caratWeight: '2.0 ct',
      clarity: 'Eye Clean',
      color: 'Royal Blue',
      dimensions: '8mm x 10mm',
      certification: 'AGS Certified',
    },
    description: 'An elegant pendant featuring a deep blue sapphire surrounded by a halo of diamonds.',
    slug: 'sapphire-halo-pendant',
    inStock: true,
    isNew: true,
  },
];

function JewelryCard({
  item,
  show360View,
  showSpecs,
  showCertification,
  onAddToCart,
  onAddToWishlist,
}: {
  item: JewelryItem;
  show360View?: boolean;
  showSpecs?: boolean;
  showCertification?: boolean;
  onAddToCart?: (productId: string) => void;
  onAddToWishlist?: (productId: string) => void;
}) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [is360Mode, setIs360Mode] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [showDetails, setShowDetails] = useState(false);
  const imageRef = useRef<HTMLDivElement>(null);

  const handleDrag = (e: React.MouseEvent) => {
    if (!is360Mode || !item.image360) return;
    const rect = imageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const percentage = (x / rect.width) * 100;
    setRotation(percentage * 3.6); // 360 degrees
  };

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % item.images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + item.images.length) % item.images.length);
  };

  const discount = item.compareAtPrice
    ? Math.round(((item.compareAtPrice - item.price) / item.compareAtPrice) * 100)
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="group"
    >
      <div className="bg-card rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-shadow duration-500">
        {/* Image Section */}
        <div
          ref={imageRef}
          className="relative aspect-square bg-gradient-to-br from-muted/50 to-muted overflow-hidden"
          onMouseMove={handleDrag}
        >
          <AnimatePresence mode="wait">
            <motion.img
              key={currentImageIndex}
              src={item.images[currentImageIndex]}
              alt={item.name}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className={cn(
                'w-full h-full object-cover transition-transform duration-700',
                isZoomed ? 'scale-150 cursor-zoom-out' : 'cursor-zoom-in',
                is360Mode && 'cursor-grab'
              )}
              style={is360Mode ? { transform: `rotateY(${rotation}deg)` } : undefined}
              onClick={() => !is360Mode && setIsZoomed(!isZoomed)}
              draggable={false}
            />
          </AnimatePresence>

          {/* Badges */}
          <div className="absolute top-4 left-4 flex flex-col gap-2">
            {item.isNew && (
              <Badge className="bg-blue-600">
                <Sparkles className="h-3 w-3 mr-1" />
                New
              </Badge>
            )}
            {item.isBestseller && (
              <Badge className="bg-amber-600">
                <Award className="h-3 w-3 mr-1" />
                Bestseller
              </Badge>
            )}
            {discount > 0 && (
              <Badge variant="destructive">-{discount}%</Badge>
            )}
          </div>

          {/* Actions */}
          <div className="absolute top-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => onAddToWishlist?.(item.id)}
                    className="p-2 rounded-full bg-background/80 backdrop-blur-sm hover:bg-background transition-colors"
                  >
                    <Heart className="h-4 w-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>Add to Wishlist</TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button className="p-2 rounded-full bg-background/80 backdrop-blur-sm hover:bg-background transition-colors">
                    <Share2 className="h-4 w-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>Share</TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => setIsZoomed(!isZoomed)}
                    className="p-2 rounded-full bg-background/80 backdrop-blur-sm hover:bg-background transition-colors"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>Zoom</TooltipContent>
              </Tooltip>
            </TooltipProvider>

            {show360View && item.image360 && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      onClick={() => setIs360Mode(!is360Mode)}
                      className={cn(
                        'p-2 rounded-full backdrop-blur-sm transition-colors',
                        is360Mode
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-background/80 hover:bg-background'
                      )}
                    >
                      <RotateCw className="h-4 w-4" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>360° View</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </div>

          {/* Image Navigation */}
          {item.images.length > 1 && !is360Mode && (
            <>
              <button
                onClick={prevImage}
                className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-background/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={nextImage}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-background/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <ChevronRight className="h-4 w-4" />
              </button>

              {/* Dots */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                {item.images.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={cn(
                      'w-2 h-2 rounded-full transition-all',
                      currentImageIndex === index
                        ? 'bg-primary w-4'
                        : 'bg-background/60 hover:bg-background'
                    )}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* Content */}
        <div className="p-6">
          {item.collection && (
            <p className="text-sm text-muted-foreground mb-1">{item.collection}</p>
          )}

          <h3 className="font-bold text-xl mb-2">{item.name}</h3>

          {/* Price */}
          <div className="flex items-center gap-3 mb-4">
            <span className="text-2xl font-bold">${item.price.toLocaleString()}</span>
            {item.compareAtPrice && (
              <span className="text-lg text-muted-foreground line-through">
                ${item.compareAtPrice.toLocaleString()}
              </span>
            )}
          </div>

          {/* Key Specs */}
          {showSpecs && (
            <div className="grid grid-cols-2 gap-2 mb-4 text-sm">
              <div className="flex items-center gap-2">
                <Gem className="h-4 w-4 text-muted-foreground" />
                <span>{item.specs.gemstone || item.specs.material}</span>
              </div>
              {item.specs.caratWeight && (
                <div className="flex items-center gap-2">
                  <Ruler className="h-4 w-4 text-muted-foreground" />
                  <span>{item.specs.caratWeight}</span>
                </div>
              )}
              {item.specs.clarity && (
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-muted-foreground" />
                  <span>{item.specs.clarity} Clarity</span>
                </div>
              )}
              {showCertification && item.specs.certification && (
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-green-600" />
                  <span className="text-green-600">{item.specs.certification}</span>
                </div>
              )}
            </div>
          )}

          {/* Expandable Details */}
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="flex items-center gap-1 text-sm text-primary mb-4"
          >
            <Info className="h-4 w-4" />
            {showDetails ? 'Hide Details' : 'View Details'}
          </button>

          <AnimatePresence>
            {showDetails && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden mb-4"
              >
                <div className="p-4 bg-muted rounded-lg space-y-2 text-sm">
                  <p><strong>Material:</strong> {item.specs.material}</p>
                  {item.specs.gemstone && <p><strong>Gemstone:</strong> {item.specs.gemstone}</p>}
                  {item.specs.color && <p><strong>Color:</strong> {item.specs.color}</p>}
                  {item.specs.cut && <p><strong>Cut:</strong> {item.specs.cut}</p>}
                  {item.specs.dimensions && <p><strong>Dimensions:</strong> {item.specs.dimensions}</p>}
                  {item.specs.weight && <p><strong>Weight:</strong> {item.specs.weight}</p>}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Actions */}
          <div className="flex gap-3">
            <Button className="flex-1" onClick={() => onAddToCart?.(item.id)}>
              <ShoppingBag className="h-4 w-4 mr-2" />
              Add to Cart
            </Button>
            <Button variant="outline" asChild>
              <Link to={`/products/${item.slug}`}>View</Link>
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function V2JewelryShowcase({
  title = 'Fine Jewelry',
  subtitle = 'Exquisite craftsmanship, timeless elegance',
  items = defaultItems,
  layout = 'grid',
  show360View = true,
  showSpecs = true,
  showCertification = true,
  onAddToCart,
  onAddToWishlist,
  className,
}: V2JewelryShowcaseProps) {
  return (
    <section className={cn('py-16', className)}>
      <div className="container mx-auto px-4">
        {/* Header */}
        {(title || subtitle) && (
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            {subtitle && (
              <p className="text-sm font-medium text-primary mb-2 uppercase tracking-wider">
                {subtitle}
              </p>
            )}
            {title && (
              <h2 className="text-3xl md:text-4xl font-bold">{title}</h2>
            )}
          </motion.div>
        )}

        {/* Grid */}
        <div
          className={cn(
            'grid gap-8',
            layout === 'single' && 'max-w-2xl mx-auto',
            layout === 'grid' && 'md:grid-cols-2 lg:grid-cols-3',
            layout === 'masonry' && 'md:columns-2 lg:columns-3 gap-8 space-y-8'
          )}
        >
          {items.map((item) => (
            <JewelryCard
              key={item.id}
              item={item}
              show360View={show360View}
              showSpecs={showSpecs}
              showCertification={showCertification}
              onAddToCart={onAddToCart}
              onAddToWishlist={onAddToWishlist}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default V2JewelryShowcase;
