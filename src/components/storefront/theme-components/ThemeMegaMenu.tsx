// Unified Mega Menu - Theme-Aware Styling
// Single component with visual variations via tokens

import { Link } from 'react-router-dom';
import { ThemeId } from '@/themes/types';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface CategoryWithChildren {
  id: string;
  name: string;
  slug: string;
  image?: string;
  children?: CategoryWithChildren[];
}

interface ThemeMegaMenuProps {
  category: CategoryWithChildren;
  storeSlug: string;
  themeId: ThemeId;
  onClose: () => void;
}

// Theme-specific mega menu styles
const menuStyles: Record<ThemeId, {
  container: string;
  itemStyle: string;
  imageStyle: string;
  showImages: boolean;
}> = {
  fashion: {
    container: 'bg-background border shadow-xl p-8 min-w-[400px]',
    itemStyle: 'text-sm hover:underline underline-offset-4',
    imageStyle: 'w-12 h-12 object-cover',
    showImages: false,
  },
  cosmetics: {
    container: 'bg-background border rounded-xl shadow-xl p-6 min-w-[360px]',
    itemStyle: 'text-sm font-medium hover:text-primary transition-colors',
    imageStyle: 'w-10 h-10 rounded-lg object-cover',
    showImages: true,
  },
  electronics: {
    container: 'bg-card border rounded shadow-lg p-6 min-w-[500px]',
    itemStyle: 'text-sm hover:text-primary transition-colors',
    imageStyle: 'w-14 h-14 rounded object-cover bg-muted',
    showImages: true,
  },
  food: {
    container: 'bg-background border rounded-lg shadow-lg p-6 min-w-[320px]',
    itemStyle: 'text-sm font-medium hover:text-primary transition-colors',
    imageStyle: 'w-12 h-12 rounded-lg object-cover',
    showImages: true,
  },
  health: {
    container: 'bg-background border shadow-lg p-6 min-w-[200px]',
    itemStyle: 'text-sm tracking-wide hover:text-primary transition-colors',
    imageStyle: 'w-10 h-10 object-cover',
    showImages: false,
  },
  home: {
    container: 'bg-background border rounded-lg shadow-xl p-6 min-w-[400px]',
    itemStyle: 'text-sm font-medium hover:text-primary transition-colors',
    imageStyle: 'w-16 h-16 rounded-lg object-cover',
    showImages: true,
  },
  toys: {
    container: 'bg-background border-2 border-primary/20 rounded-2xl shadow-xl p-6 min-w-[280px]',
    itemStyle: 'text-sm font-bold hover:text-primary transition-colors',
    imageStyle: 'w-12 h-12 rounded-xl object-cover',
    showImages: true,
  },
};

export function ThemeMegaMenu({
  category,
  storeSlug,
  themeId,
  onClose,
}: ThemeMegaMenuProps) {
  const styles = menuStyles[themeId] || menuStyles.fashion;
  const children = category.children || [];

  if (children.length === 0) return null;

  return (
    <div className="absolute left-0 top-full pt-2 z-50">
      <div 
        className={cn(
          styles.container,
          'animate-in fade-in slide-in-from-top-2 duration-200'
        )}
      >
        {/* Category Grid */}
        <div className={cn(
          'grid gap-3',
          styles.showImages ? 'grid-cols-1' : 'grid-cols-2'
        )}>
          {children.map((child) => (
            <Link
              key={child.id}
              to={`/store/${storeSlug}/category/${child.slug}`}
              className={cn(
                'flex items-center gap-3 p-2 rounded-lg hover:bg-muted transition-colors',
                styles.itemStyle
              )}
              onClick={onClose}
            >
              {styles.showImages && child.image && (
                <img 
                  src={child.image} 
                  alt={child.name}
                  className={styles.imageStyle}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/placeholder.svg';
                  }}
                />
              )}
              <span>{child.name}</span>
            </Link>
          ))}
        </div>

        {/* View All Link */}
        <div className="mt-4 pt-4 border-t border-border">
          <Link
            to={`/store/${storeSlug}/category/${category.slug}`}
            className="flex items-center gap-2 text-sm font-medium text-primary hover:underline"
            onClick={onClose}
          >
            View All {category.name}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
