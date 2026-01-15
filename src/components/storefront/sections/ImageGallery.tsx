import { useState, useCallback, useEffect } from 'react';
import { ThemeConfig } from '@/lib/themes';
import { X, ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ImageGalleryProps {
  theme: ThemeConfig;
  title?: string;
  images?: string[];
  columns?: number;
  aspectRatio?: string;
}

function getAspectRatioClass(ratio: string): string {
  switch (ratio) {
    case 'portrait': return 'aspect-[3/4]';
    case 'landscape': return 'aspect-[4/3]';
    case 'wide': return 'aspect-video';
    default: return 'aspect-square';
  }
}

function getGridClass(columns: number): string {
  switch (columns) {
    case 2: return 'grid-cols-1 sm:grid-cols-2';
    case 3: return 'grid-cols-2 sm:grid-cols-3';
    case 5: return 'grid-cols-2 sm:grid-cols-3 md:grid-cols-5';
    default: return 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4';
  }
}

export function ImageGallery({ 
  theme, 
  title = 'Gallery', 
  images = [], 
  columns = 4,
  aspectRatio = 'square'
}: ImageGalleryProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  const validImages = images.filter(img => img && img.trim() !== '');

  const openLightbox = (index: number) => {
    setCurrentIndex(index);
    setLightboxOpen(true);
  };

  const closeLightbox = () => {
    setLightboxOpen(false);
  };

  const goToPrevious = useCallback(() => {
    setCurrentIndex((prev) => (prev === 0 ? validImages.length - 1 : prev - 1));
  }, [validImages.length]);

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev === validImages.length - 1 ? 0 : prev + 1));
  }, [validImages.length]);

  // Keyboard navigation
  useEffect(() => {
    if (!lightboxOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') goToPrevious();
      if (e.key === 'ArrowRight') goToNext();
    };

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [lightboxOpen, goToPrevious, goToNext]);

  if (validImages.length === 0) {
    return (
      <section className="py-12 px-4">
        <div className="max-w-6xl mx-auto">
          {title && (
            <h2 className="text-2xl md:text-3xl font-bold mb-8 text-center" style={{ color: `hsl(${theme.colors.foreground})` }}>
              {title}
            </h2>
          )}
          <div className="text-center p-12 border-2 border-dashed rounded-xl">
            <p className="text-muted-foreground">Add images in page builder settings</p>
          </div>
        </div>
      </section>
    );
  }

  const aspectClass = getAspectRatioClass(aspectRatio);
  const gridClass = getGridClass(columns);

  return (
    <>
      <section className="py-12 px-4">
        <div className="max-w-6xl mx-auto">
          {title && (
            <h2 className="text-2xl md:text-3xl font-bold mb-8 text-center" style={{ color: `hsl(${theme.colors.foreground})` }}>
              {title}
            </h2>
          )}
          <div className={cn('grid gap-4', gridClass)}>
            {validImages.map((image, index) => (
              <button
                key={index}
                onClick={() => openLightbox(index)}
                className={cn(
                  'group relative overflow-hidden rounded-xl cursor-pointer transition-all duration-300',
                  'hover:shadow-xl hover:scale-[1.02]',
                  aspectClass
                )}
              >
                <img
                  src={image}
                  alt={`Gallery image ${index + 1}`}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                  <ZoomIn className="h-8 w-8 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox */}
      {lightboxOpen && (
        <div 
          className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center"
          onClick={closeLightbox}
        >
          {/* Close button */}
          <button
            onClick={closeLightbox}
            className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
          >
            <X className="h-6 w-6 text-white" />
          </button>

          {/* Navigation buttons */}
          {validImages.length > 1 && (
            <>
              <button
                onClick={(e) => { e.stopPropagation(); goToPrevious(); }}
                className="absolute left-4 top-1/2 -translate-y-1/2 z-10 p-3 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
              >
                <ChevronLeft className="h-8 w-8 text-white" />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); goToNext(); }}
                className="absolute right-4 top-1/2 -translate-y-1/2 z-10 p-3 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
              >
                <ChevronRight className="h-8 w-8 text-white" />
              </button>
            </>
          )}

          {/* Image */}
          <div 
            className="max-w-[90vw] max-h-[85vh] flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={validImages[currentIndex]}
              alt={`Gallery image ${currentIndex + 1}`}
              className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl"
            />
          </div>

          {/* Counter */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/70 text-sm">
            {currentIndex + 1} / {validImages.length}
          </div>

          {/* Thumbnail strip */}
          {validImages.length > 1 && validImages.length <= 10 && (
            <div className="absolute bottom-16 left-1/2 -translate-x-1/2 flex gap-2">
              {validImages.map((img, idx) => (
                <button
                  key={idx}
                  onClick={(e) => { e.stopPropagation(); setCurrentIndex(idx); }}
                  className={cn(
                    'w-12 h-12 rounded-lg overflow-hidden border-2 transition-all',
                    idx === currentIndex ? 'border-white scale-110' : 'border-transparent opacity-60 hover:opacity-100'
                  )}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
