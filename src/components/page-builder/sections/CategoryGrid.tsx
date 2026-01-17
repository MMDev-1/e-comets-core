// Category Grid Section
// Visual grid of product categories

import React from 'react';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CategoryGridProps {
  settings: {
    title?: string;
    subtitle?: string;
    columns?: 2 | 3 | 4 | 6;
    categoryIds?: string[];
    style?: 'card' | 'overlay' | 'minimal';
  };
  isEditing?: boolean;
  onSelect?: () => void;
}

// Demo categories for preview
const demoCategories = [
  { id: '1', name: 'New Arrivals', image: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=400', count: 124 },
  { id: '2', name: 'Best Sellers', image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=400', count: 89 },
  { id: '3', name: 'On Sale', image: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=400', count: 56 },
  { id: '4', name: 'Accessories', image: 'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?w=400', count: 203 },
  { id: '5', name: 'Footwear', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400', count: 78 },
  { id: '6', name: 'Outerwear', image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=400', count: 45 },
];

export function CategoryGrid({ settings, isEditing, onSelect }: CategoryGridProps) {
  const {
    title = 'Shop by Category',
    subtitle = 'Find exactly what you\'re looking for',
    columns = 3,
    style = 'overlay',
  } = settings;

  const gridCols = {
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4',
    6: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6',
  };

  const categories = demoCategories.slice(0, columns === 6 ? 6 : columns === 4 ? 4 : 3);

  return (
    <section
      className={cn(
        'py-16 px-6 bg-muted/30',
        isEditing && 'cursor-pointer hover:ring-2 hover:ring-primary/50 transition-all'
      )}
      onClick={onSelect}
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold mb-2">{title}</h2>
          <p className="text-muted-foreground">{subtitle}</p>
        </div>

        {/* Grid */}
        <div className={cn('grid gap-4', gridCols[columns])}>
          {categories.map((category) => (
            <div
              key={category.id}
              className={cn(
                'group relative rounded-xl overflow-hidden cursor-pointer',
                style === 'overlay' && 'aspect-[4/3]',
                style === 'card' && 'bg-card border',
                style === 'minimal' && 'aspect-square'
              )}
            >
              {style === 'overlay' && (
                <>
                  <img
                    src={category.image}
                    alt={category.name}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <h3 className="font-semibold text-lg mb-1">{category.name}</h3>
                    <div className="flex items-center gap-1 text-sm text-white/80 group-hover:text-white transition-colors">
                      <span>{category.count} products</span>
                      <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </>
              )}

              {style === 'card' && (
                <div className="p-6">
                  <div className="aspect-square rounded-lg overflow-hidden mb-4 bg-muted">
                    <img
                      src={category.image}
                      alt={category.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <h3 className="font-semibold text-lg mb-1">{category.name}</h3>
                  <p className="text-sm text-muted-foreground">{category.count} products</p>
                </div>
              )}

              {style === 'minimal' && (
                <>
                  <img
                    src={category.image}
                    alt={category.name}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition-colors" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <h3 className="font-bold text-xl text-white">{category.name}</h3>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default CategoryGrid;
