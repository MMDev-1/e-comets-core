// Featured Products Section
// Grid display of featured/selected products

import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FeaturedProductsProps {
  settings: {
    title?: string;
    subtitle?: string;
    columns?: 2 | 3 | 4;
    showPrices?: boolean;
    showRatings?: boolean;
    productIds?: string[];
  };
  isEditing?: boolean;
  onSelect?: () => void;
}

// Demo products for preview
const demoProducts = [
  { id: '1', name: 'Classic White Tee', price: 29.99, comparePrice: 39.99, image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400', rating: 4.5 },
  { id: '2', name: 'Leather Crossbody Bag', price: 89.99, image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400', rating: 4.8 },
  { id: '3', name: 'Minimal Watch', price: 149.99, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400', rating: 4.7 },
  { id: '4', name: 'Wireless Earbuds', price: 79.99, comparePrice: 99.99, image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400', rating: 4.6 },
];

export function FeaturedProducts({ settings, isEditing, onSelect }: FeaturedProductsProps) {
  const {
    title = 'Featured Products',
    subtitle = 'Handpicked items just for you',
    columns = 4,
    showPrices = true,
    showRatings = true,
  } = settings;

  const gridCols = {
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4',
  };

  return (
    <section
      className={cn(
        'py-16 px-6',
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

        {/* Products Grid */}
        <div className={cn('grid gap-6', gridCols[columns])}>
          {demoProducts.map((product) => (
            <div key={product.id} className="group">
              {/* Image */}
              <div className="relative aspect-square rounded-lg overflow-hidden bg-muted mb-3">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                {product.comparePrice && (
                  <Badge className="absolute top-2 left-2 bg-destructive">
                    Sale
                  </Badge>
                )}
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button size="icon" variant="secondary" className="h-8 w-8">
                    <Heart className="h-4 w-4" />
                  </Button>
                </div>
                <div className="absolute bottom-2 left-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button size="sm" className="w-full gap-2">
                    <ShoppingCart className="h-4 w-4" />
                    Add to Cart
                  </Button>
                </div>
              </div>

              {/* Info */}
              <div className="space-y-1">
                <h3 className="font-medium truncate">{product.name}</h3>
                {showRatings && (
                  <div className="flex items-center gap-1">
                    <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm text-muted-foreground">{product.rating}</span>
                  </div>
                )}
                {showPrices && (
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">${product.price}</span>
                    {product.comparePrice && (
                      <span className="text-sm text-muted-foreground line-through">
                        ${product.comparePrice}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default FeaturedProducts;
