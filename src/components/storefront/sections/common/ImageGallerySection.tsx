import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface ImageItem {
  url: string;
  link?: string;
  title?: string;
}

interface ImageGallerySectionProps {
  settings?: Record<string, unknown>;
  storeSlug: string;
}

export function ImageGallerySection({ 
  settings = {},
  storeSlug
}: ImageGallerySectionProps) {
  const title = (settings.title as string) || '';
  const columns = (settings.columns as number) || 4;
  const images = (settings.images as ImageItem[]) || [];
  
  const gridColsClass = {
    2: 'grid-cols-2',
    3: 'grid-cols-3',
    4: 'grid-cols-2 md:grid-cols-4',
    5: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-5',
    6: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-6',
  };

  if (images.length === 0) return null;
  
  return (
    <section className="py-8 px-4">
      <div className="container mx-auto">
        {title && (
          <h2 
            className="text-xl md:text-2xl font-bold text-center mb-6 uppercase tracking-wider"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {title}
          </h2>
        )}
        <div className={cn(
          "grid gap-2 md:gap-4",
          gridColsClass[columns as keyof typeof gridColsClass] || gridColsClass[4]
        )}>
          {images.map((img, idx) => {
            const content = (
              <div className="relative aspect-square overflow-hidden group">
                <img 
                  src={img.url} 
                  alt={img.title || `Gallery image ${idx + 1}`}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  onError={(e) => { (e.target as HTMLImageElement).src = '/placeholder.svg'; }}
                />
                {img.title && (
                  <div className="absolute inset-0 flex items-end justify-center bg-gradient-to-t from-black/50 to-transparent p-4">
                    <span className="text-white font-medium text-sm uppercase tracking-wide">
                      {img.title}
                    </span>
                  </div>
                )}
              </div>
            );
            
            if (img.link) {
              return (
                <Link 
                  key={idx} 
                  to={`/store/${storeSlug}${img.link.startsWith('/') ? img.link : `/${img.link}`}`}
                  className="block"
                >
                  {content}
                </Link>
              );
            }
            
            return <div key={idx}>{content}</div>;
          })}
        </div>
      </div>
    </section>
  );
}
