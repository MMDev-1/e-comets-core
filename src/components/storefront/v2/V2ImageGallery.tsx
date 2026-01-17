// V2 Image Gallery - Masonry/grid layouts
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface GalleryImage {
  id: string;
  src: string;
  alt: string;
  caption?: string;
  link?: string;
}

export interface V2ImageGalleryProps {
  title?: string;
  images: GalleryImage[];
  layout?: 'grid' | 'masonry' | 'featured';
  columns?: 2 | 3 | 4;
  gap?: 'sm' | 'md' | 'lg';
  aspectRatio?: 'square' | 'portrait' | 'landscape' | 'auto';
  lightbox?: boolean;
  className?: string;
}

export function V2ImageGallery({
  title,
  images = [],
  layout = 'grid',
  columns = 3,
  gap = 'md',
  aspectRatio = 'square',
  lightbox = true,
  className,
}: V2ImageGalleryProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  
  // Safety check: ensure images is always an array
  const safeImages = Array.isArray(images) ? images : [];

  const columnClasses = {
    2: 'grid-cols-2',
    3: 'grid-cols-2 md:grid-cols-3',
    4: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
  };

  const gapClasses = {
    sm: 'gap-2',
    md: 'gap-4',
    lg: 'gap-6',
  };

  const aspectClasses = {
    square: 'aspect-square',
    portrait: 'aspect-[3/4]',
    landscape: 'aspect-[4/3]',
    auto: '',
  };

  const openLightbox = (index: number) => {
    if (lightbox) {
      setActiveIndex(index);
      setLightboxOpen(true);
    }
  };

  const navigateLightbox = (direction: 'prev' | 'next') => {
    setActiveIndex((prev) => {
      if (direction === 'prev') {
        return prev === 0 ? safeImages.length - 1 : prev - 1;
      }
      return prev === safeImages.length - 1 ? 0 : prev + 1;
    });
  };

  const renderImage = (image: GalleryImage, index: number) => {
    const content = (
      <motion.div
        className={cn(
          'group relative overflow-hidden rounded-lg bg-muted cursor-pointer',
          aspectRatio !== 'auto' && aspectClasses[aspectRatio]
        )}
        whileHover={{ scale: 1.02 }}
        transition={{ duration: 0.3 }}
        onClick={() => openLightbox(index)}
      >
        <img
          src={image.src}
          alt={image.alt}
          className={cn(
            'w-full h-full object-cover transition-transform duration-500 group-hover:scale-110',
            aspectRatio === 'auto' && 'h-auto'
          )}
          loading="lazy"
        />
        
        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
          <ZoomIn className="text-white opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8" />
        </div>

        {/* Caption */}
        {image.caption && (
          <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
            <p className="text-white text-sm">{image.caption}</p>
          </div>
        )}
      </motion.div>
    );

    if (image.link && !lightbox) {
      return (
        <a key={image.id} href={image.link}>
          {content}
        </a>
      );
    }

    return <div key={image.id}>{content}</div>;
  };

  const renderGrid = () => (
    <div className={cn('grid', columnClasses[columns], gapClasses[gap])}>
      {safeImages.map((image, index) => renderImage(image, index))}
    </div>
  );

  const renderMasonry = () => (
    <div className={cn('columns-2 md:columns-3', gapClasses[gap])}>
      {safeImages.map((image, index) => (
        <div key={image.id} className="break-inside-avoid mb-4">
          {renderImage(image, index)}
        </div>
      ))}
    </div>
  );

  const renderFeatured = () => (
    <div className={cn('grid grid-cols-2 md:grid-cols-4', gapClasses[gap])}>
      {/* Featured large image */}
      <div className="col-span-2 row-span-2">
        {safeImages[0] && renderImage(safeImages[0], 0)}
      </div>
      {/* Smaller images */}
      {safeImages.slice(1, 5).map((image, index) => (
        <div key={image.id}>{renderImage(image, index + 1)}</div>
      ))}
    </div>
  );
  
  // Don't render if no images
  if (safeImages.length === 0) {
    return null;
  }

  return (
    <section className={cn('py-8 md:py-12', className)}>
      {title && (
        <motion.h2
          className="text-2xl md:text-3xl font-bold text-foreground mb-6 md:mb-8 text-center"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {title}
        </motion.h2>
      )}

      {layout === 'grid' && renderGrid()}
      {layout === 'masonry' && renderMasonry()}
      {layout === 'featured' && renderFeatured()}

      {/* Lightbox */}
      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent className="max-w-5xl p-0 bg-black/95 border-none">
          <div className="relative">
            {/* Close Button */}
            <Button
              size="icon"
              variant="ghost"
              className="absolute top-4 right-4 z-10 text-white hover:bg-white/20"
              onClick={() => setLightboxOpen(false)}
            >
              <X className="h-5 w-5" />
            </Button>

            {/* Navigation */}
            {safeImages.length > 1 && (
              <>
                <Button
                  size="icon"
                  variant="ghost"
                  className="absolute left-4 top-1/2 -translate-y-1/2 z-10 text-white hover:bg-white/20"
                  onClick={() => navigateLightbox('prev')}
                >
                  <ChevronLeft className="h-8 w-8" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  className="absolute right-4 top-1/2 -translate-y-1/2 z-10 text-white hover:bg-white/20"
                  onClick={() => navigateLightbox('next')}
                >
                  <ChevronRight className="h-8 w-8" />
                </Button>
              </>
            )}

            {/* Image */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeIndex}
                className="flex items-center justify-center min-h-[60vh] p-8"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <img
                  src={safeImages[activeIndex]?.src}
                  alt={safeImages[activeIndex]?.alt}
                  className="max-w-full max-h-[80vh] object-contain"
                />
              </motion.div>
            </AnimatePresence>

            {/* Caption & Counter */}
            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
              <div className="flex items-center justify-between text-white">
                <span className="text-sm">
                  {activeIndex + 1} / {safeImages.length}
                </span>
                {safeImages[activeIndex]?.caption && (
                  <p className="text-sm">{safeImages[activeIndex].caption}</p>
                )}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
