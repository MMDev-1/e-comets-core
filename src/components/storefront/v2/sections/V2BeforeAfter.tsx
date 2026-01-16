// V2 Before/After Slider - Health & Beauty transformation showcase
import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { ArrowRight, Star, Clock, CheckCircle2 } from 'lucide-react';

interface BeforeAfterItem {
  id: string;
  beforeImage: string;
  afterImage: string;
  title: string;
  description?: string;
  duration?: string; // e.g., "4 weeks"
  rating?: number;
  reviewCount?: number;
  productId?: string;
  productName?: string;
  productSlug?: string;
  productPrice?: number;
  benefits?: string[];
}

export interface V2BeforeAfterProps {
  title?: string;
  subtitle?: string;
  items: BeforeAfterItem[];
  layout?: 'single' | 'grid' | 'carousel';
  showProduct?: boolean;
  showTestimonial?: boolean;
  onAddToCart?: (productId: string) => void;
  className?: string;
}

const defaultItems: BeforeAfterItem[] = [
  {
    id: '1',
    beforeImage: 'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=600',
    afterImage: 'https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=600',
    title: 'Radiant Skin Transformation',
    description: 'See the visible difference after using our vitamin C serum',
    duration: '4 weeks',
    rating: 4.9,
    reviewCount: 2847,
    productId: 'p1',
    productName: 'Vitamin C Brightening Serum',
    productSlug: 'vitamin-c-serum',
    productPrice: 45.00,
    benefits: ['Reduces dark spots', 'Evens skin tone', 'Boosts radiance'],
  },
  {
    id: '2',
    beforeImage: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=600',
    afterImage: 'https://images.unsplash.com/photo-1522337094846-8a818192de1f?w=600',
    title: 'Hair Repair Journey',
    description: 'Damaged hair restored to healthy, shiny locks',
    duration: '8 weeks',
    rating: 4.7,
    reviewCount: 1523,
    productId: 'p2',
    productName: 'Keratin Repair Treatment',
    productSlug: 'keratin-treatment',
    productPrice: 32.00,
    benefits: ['Repairs damage', 'Adds shine', 'Reduces frizz'],
  },
];

function BeforeAfterSlider({
  item,
  showProduct,
  onAddToCart,
}: {
  item: BeforeAfterItem;
  showProduct?: boolean;
  onAddToCart?: (productId: string) => void;
}) {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMove = (clientX: number) => {
    if (!containerRef.current) return;
    
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = (x / rect.width) * 100;
    setSliderPosition(Math.min(Math.max(percentage, 0), 100));
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    handleMove(e.clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    handleMove(e.touches[0].clientX);
  };

  useEffect(() => {
    const handleMouseUp = () => setIsDragging(false);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('touchend', handleMouseUp);
    return () => {
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchend', handleMouseUp);
    };
  }, []);

  return (
    <div className="space-y-4">
      {/* Slider Container */}
      <div
        ref={containerRef}
        className="relative aspect-[4/3] rounded-xl overflow-hidden cursor-ew-resize select-none"
        onMouseDown={() => setIsDragging(true)}
        onMouseMove={handleMouseMove}
        onTouchStart={() => setIsDragging(true)}
        onTouchMove={handleTouchMove}
      >
        {/* After Image (Background) */}
        <img
          src={item.afterImage}
          alt="After"
          className="absolute inset-0 w-full h-full object-cover"
          draggable={false}
        />

        {/* Before Image (Clipped) */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ width: `${sliderPosition}%` }}
        >
          <img
            src={item.beforeImage}
            alt="Before"
            className="absolute inset-0 w-full h-full object-cover"
            style={{ width: `${(100 / sliderPosition) * 100}%` }}
            draggable={false}
          />
        </div>

        {/* Slider Handle */}
        <div
          className="absolute top-0 bottom-0 w-1 bg-white shadow-lg cursor-ew-resize z-10"
          style={{ left: `${sliderPosition}%`, transform: 'translateX(-50%)' }}
        >
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white shadow-xl flex items-center justify-center">
            <div className="flex gap-0.5">
              <div className="w-0.5 h-4 bg-muted-foreground rounded-full" />
              <div className="w-0.5 h-4 bg-muted-foreground rounded-full" />
            </div>
          </div>
        </div>

        {/* Labels */}
        <div className="absolute top-4 left-4 z-10">
          <Badge variant="secondary" className="bg-background/80 backdrop-blur-sm">
            Before
          </Badge>
        </div>
        <div className="absolute top-4 right-4 z-10">
          <Badge variant="secondary" className="bg-background/80 backdrop-blur-sm">
            After
          </Badge>
        </div>

        {/* Duration badge */}
        {item.duration && (
          <div className="absolute bottom-4 right-4 z-10">
            <Badge className="bg-primary">
              <Clock className="h-3 w-3 mr-1" />
              {item.duration}
            </Badge>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="space-y-3">
        <h3 className="font-bold text-xl">{item.title}</h3>
        {item.description && (
          <p className="text-muted-foreground">{item.description}</p>
        )}

        {/* Rating */}
        {item.rating && (
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={cn(
                    'h-4 w-4',
                    i < Math.floor(item.rating!) ? 'text-yellow-400 fill-yellow-400' : 'text-muted'
                  )}
                />
              ))}
            </div>
            <span className="font-medium">{item.rating}</span>
            {item.reviewCount && (
              <span className="text-muted-foreground">
                ({item.reviewCount.toLocaleString()} reviews)
              </span>
            )}
          </div>
        )}

        {/* Benefits */}
        {item.benefits && item.benefits.length > 0 && (
          <ul className="space-y-1">
            {item.benefits.map((benefit, index) => (
              <li key={index} className="flex items-center gap-2 text-sm">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                {benefit}
              </li>
            ))}
          </ul>
        )}

        {/* Product CTA */}
        {showProduct && item.productId && (
          <div className="flex items-center gap-3 pt-2 border-t">
            <div className="flex-1">
              <p className="font-medium">{item.productName}</p>
              <p className="text-lg font-bold text-primary">
                ${item.productPrice?.toFixed(2)}
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" asChild>
                <Link to={`/products/${item.productSlug}`}>
                  View
                </Link>
              </Button>
              <Button size="sm" onClick={() => onAddToCart?.(item.productId!)}>
                Add to Cart
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function V2BeforeAfter({
  title = 'Real Results',
  subtitle = 'See the transformation our customers experience',
  items = defaultItems,
  layout = 'grid',
  showProduct = true,
  showTestimonial = true,
  onAddToCart,
  className,
}: V2BeforeAfterProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <section className={cn('py-16 bg-muted/30', className)}>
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

        {/* Content based on layout */}
        {layout === 'single' && items.length > 0 && (
          <div className="max-w-2xl mx-auto">
            <BeforeAfterSlider
              item={items[0]}
              showProduct={showProduct}
              onAddToCart={onAddToCart}
            />
          </div>
        )}

        {layout === 'grid' && (
          <div className="grid gap-8 md:grid-cols-2">
            {items.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <BeforeAfterSlider
                  item={item}
                  showProduct={showProduct}
                  onAddToCart={onAddToCart}
                />
              </motion.div>
            ))}
          </div>
        )}

        {layout === 'carousel' && (
          <div className="space-y-6">
            <div className="max-w-2xl mx-auto">
              <BeforeAfterSlider
                item={items[activeIndex]}
                showProduct={showProduct}
                onAddToCart={onAddToCart}
              />
            </div>

            {/* Thumbnails */}
            {items.length > 1 && (
              <div className="flex justify-center gap-4">
                {items.map((item, index) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveIndex(index)}
                    className={cn(
                      'relative w-20 h-20 rounded-lg overflow-hidden border-2 transition-all',
                      activeIndex === index
                        ? 'border-primary scale-105'
                        : 'border-transparent opacity-60 hover:opacity-100'
                    )}
                  >
                    <img
                      src={item.afterImage}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* CTA */}
        <motion.div
          className="text-center mt-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <Button size="lg" asChild>
            <Link to="/products">
              Shop All Products
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </motion.div>
      </div>
    </section>
  );
}

export default V2BeforeAfter;
