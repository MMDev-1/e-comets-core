// V2 Lookbook Grid - Fashion/Lifestyle image gallery with shoppable hotspots
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Plus, ShoppingBag, X, ChevronLeft, ChevronRight } from 'lucide-react';

interface Hotspot {
  id: string;
  x: number; // percentage
  y: number; // percentage
  productId: string;
  productName: string;
  productPrice: number;
  productImage?: string;
  productSlug: string;
}

interface LookbookItem {
  id: string;
  image: string;
  title: string;
  description?: string;
  hotspots?: Hotspot[];
  link?: string;
}

export interface V2LookbookGridProps {
  title?: string;
  subtitle?: string;
  items: LookbookItem[];
  layout?: 'grid' | 'masonry' | 'featured';
  columns?: 2 | 3 | 4;
  showHotspots?: boolean;
  enableLightbox?: boolean;
  onAddToCart?: (productId: string) => void;
  className?: string;
}

const defaultItems: LookbookItem[] = [
  {
    id: '1',
    image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=800',
    title: 'Summer Collection',
    description: 'Light and breezy styles for warm days',
    hotspots: [
      { id: 'h1', x: 45, y: 30, productId: '1', productName: 'Linen Dress', productPrice: 89.99, productSlug: 'linen-dress' },
      { id: 'h2', x: 60, y: 70, productId: '2', productName: 'Woven Bag', productPrice: 45.00, productSlug: 'woven-bag' },
    ],
  },
  {
    id: '2',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800',
    title: 'Urban Style',
    description: 'City-ready looks',
    hotspots: [
      { id: 'h3', x: 50, y: 40, productId: '3', productName: 'Oversized Blazer', productPrice: 129.99, productSlug: 'oversized-blazer' },
    ],
  },
  {
    id: '3',
    image: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=800',
    title: 'Evening Elegance',
    description: 'Glamorous after-dark looks',
  },
  {
    id: '4',
    image: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=800',
    title: 'Weekend Casual',
    description: 'Relaxed weekend outfits',
  },
];

export function V2LookbookGrid({
  title = 'Shop The Look',
  subtitle = 'Get inspired by our curated collections',
  items = defaultItems,
  layout = 'grid',
  columns = 2,
  showHotspots = true,
  enableLightbox = true,
  onAddToCart,
  className,
}: V2LookbookGridProps) {
  const [activeHotspot, setActiveHotspot] = useState<string | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const columnClasses = {
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
  };

  const handleImageClick = (index: number) => {
    if (enableLightbox) {
      setLightboxIndex(index);
      setLightboxOpen(true);
    }
  };

  const navigateLightbox = (direction: 'prev' | 'next') => {
    setLightboxIndex((prev) => {
      if (direction === 'prev') {
        return prev === 0 ? items.length - 1 : prev - 1;
      }
      return prev === items.length - 1 ? 0 : prev + 1;
    });
  };

  const renderHotspot = (hotspot: Hotspot, itemId: string) => {
    const isActive = activeHotspot === `${itemId}-${hotspot.id}`;

    return (
      <motion.div
        key={hotspot.id}
        className="absolute z-10"
        style={{ left: `${hotspot.x}%`, top: `${hotspot.y}%` }}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.3 }}
      >
        <button
          onClick={(e) => {
            e.stopPropagation();
            setActiveHotspot(isActive ? null : `${itemId}-${hotspot.id}`);
          }}
          className={cn(
            'relative flex items-center justify-center w-8 h-8 rounded-full transition-all duration-300',
            isActive
              ? 'bg-primary text-primary-foreground scale-110'
              : 'bg-background/80 backdrop-blur-sm hover:bg-primary hover:text-primary-foreground'
          )}
        >
          {isActive ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {!isActive && (
            <motion.div
              className="absolute inset-0 rounded-full border-2 border-primary"
              animate={{ scale: [1, 1.5], opacity: [0.5, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
          )}
        </button>

        <AnimatePresence>
          {isActive && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.9 }}
              className="absolute left-1/2 -translate-x-1/2 mt-2 w-48 bg-background rounded-lg shadow-xl border p-3 z-20"
            >
              {hotspot.productImage && (
                <img
                  src={hotspot.productImage}
                  alt={hotspot.productName}
                  className="w-full h-24 object-cover rounded mb-2"
                />
              )}
              <p className="font-medium text-sm">{hotspot.productName}</p>
              <p className="text-primary font-bold">${hotspot.productPrice.toFixed(2)}</p>
              <div className="flex gap-2 mt-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 text-xs"
                  asChild
                >
                  <Link to={`/products/${hotspot.productSlug}`}>View</Link>
                </Button>
                <Button
                  size="sm"
                  className="flex-1 text-xs"
                  onClick={() => onAddToCart?.(hotspot.productId)}
                >
                  <ShoppingBag className="h-3 w-3 mr-1" />
                  Add
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  };

  const renderItem = (item: LookbookItem, index: number) => {
    const isFeatured = layout === 'featured' && index === 0;

    return (
      <motion.div
        key={item.id}
        className={cn(
          'group relative overflow-hidden rounded-xl cursor-pointer',
          isFeatured && 'md:col-span-2 md:row-span-2'
        )}
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: index * 0.1 }}
        onClick={() => handleImageClick(index)}
      >
        <div className={cn('relative', isFeatured ? 'aspect-square md:aspect-[4/5]' : 'aspect-[3/4]')}>
          <img
            src={item.image}
            alt={item.title}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          
          {/* Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          {/* Hotspots */}
          {showHotspots && item.hotspots?.map((hotspot) => renderHotspot(hotspot, item.id))}

          {/* Content */}
          <div className="absolute bottom-0 left-0 right-0 p-6 text-white transform translate-y-4 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300">
            <h3 className="text-xl font-bold mb-1">{item.title}</h3>
            {item.description && (
              <p className="text-sm text-white/80">{item.description}</p>
            )}
            {item.hotspots && item.hotspots.length > 0 && (
              <Badge variant="secondary" className="mt-2">
                {item.hotspots.length} item{item.hotspots.length > 1 ? 's' : ''} in this look
              </Badge>
            )}
          </div>
        </div>
      </motion.div>
    );
  };

  const renderMasonry = () => (
    <div className="columns-1 md:columns-2 lg:columns-3 gap-4 space-y-4">
      {items.map((item, index) => (
        <div key={item.id} className="break-inside-avoid">
          {renderItem(item, index)}
        </div>
      ))}
    </div>
  );

  const renderGrid = () => (
    <div className={cn('grid gap-4', columnClasses[columns])}>
      {items.map((item, index) => renderItem(item, index))}
    </div>
  );

  const renderFeatured = () => (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {items.map((item, index) => renderItem(item, index))}
    </div>
  );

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

        {/* Content */}
        {layout === 'masonry' && renderMasonry()}
        {layout === 'grid' && renderGrid()}
        {layout === 'featured' && renderFeatured()}

        {/* Lightbox */}
        <AnimatePresence>
          {lightboxOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center"
              onClick={() => setLightboxOpen(false)}
            >
              <button
                className="absolute top-4 right-4 text-white p-2 hover:bg-white/10 rounded-full"
                onClick={() => setLightboxOpen(false)}
              >
                <X className="h-6 w-6" />
              </button>

              <button
                className="absolute left-4 top-1/2 -translate-y-1/2 text-white p-2 hover:bg-white/10 rounded-full"
                onClick={(e) => { e.stopPropagation(); navigateLightbox('prev'); }}
              >
                <ChevronLeft className="h-8 w-8" />
              </button>

              <button
                className="absolute right-4 top-1/2 -translate-y-1/2 text-white p-2 hover:bg-white/10 rounded-full"
                onClick={(e) => { e.stopPropagation(); navigateLightbox('next'); }}
              >
                <ChevronRight className="h-8 w-8" />
              </button>

              <motion.div
                key={lightboxIndex}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="relative max-w-4xl max-h-[80vh]"
                onClick={(e) => e.stopPropagation()}
              >
                <img
                  src={items[lightboxIndex].image}
                  alt={items[lightboxIndex].title}
                  className="max-h-[80vh] object-contain"
                />
                
                {/* Hotspots in lightbox */}
                {showHotspots && items[lightboxIndex].hotspots?.map((hotspot) => (
                  renderHotspot(hotspot, items[lightboxIndex].id)
                ))}

                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6 text-white">
                  <h3 className="text-2xl font-bold">{items[lightboxIndex].title}</h3>
                  {items[lightboxIndex].description && (
                    <p className="text-white/80 mt-1">{items[lightboxIndex].description}</p>
                  )}
                </div>
              </motion.div>

              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/60 text-sm">
                {lightboxIndex + 1} / {items.length}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

export default V2LookbookGrid;
