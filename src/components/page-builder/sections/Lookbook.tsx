// Lookbook Section (Fashion)
// Editorial-style product showcase

import React, { useState } from 'react';
import { ArrowRight, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface LookbookProps {
  settings: {
    title?: string;
    subtitle?: string;
    looks?: Array<{
      name: string;
      image: string;
      description: string;
      products: Array<{
        name: string;
        price: number;
      }>;
    }>;
  };
  isEditing?: boolean;
  onSelect?: () => void;
}

const demoLooks = [
  {
    name: 'Urban Minimalist',
    image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=600',
    description: 'Clean lines and neutral tones for the modern professional',
    products: [
      { name: 'Oversized Blazer', price: 189 },
      { name: 'High-Waist Trousers', price: 89 },
      { name: 'Leather Tote', price: 249 },
    ],
  },
  {
    name: 'Weekend Casual',
    image: 'https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?w=600',
    description: 'Effortless style for your days off',
    products: [
      { name: 'Denim Jacket', price: 129 },
      { name: 'Cotton Tee', price: 39 },
      { name: 'Sneakers', price: 159 },
    ],
  },
  {
    name: 'Evening Elegance',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600',
    description: 'Make a statement at your next event',
    products: [
      { name: 'Silk Dress', price: 299 },
      { name: 'Statement Earrings', price: 79 },
      { name: 'Clutch Bag', price: 149 },
    ],
  },
];

export function Lookbook({ settings, isEditing, onSelect }: LookbookProps) {
  const [activeLook, setActiveLook] = useState(0);

  const {
    title = 'The Lookbook',
    subtitle = 'Curated outfits for every occasion',
    looks = demoLooks,
  } = settings;

  const currentLook = looks[activeLook];

  return (
    <section
      className={cn(
        'py-16 px-6',
        isEditing && 'cursor-pointer hover:ring-2 hover:ring-primary/50 transition-all'
      )}
      onClick={onSelect}
    >
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-2">{title}</h2>
          <p className="text-muted-foreground">{subtitle}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Image */}
          <div className="relative aspect-[3/4] rounded-2xl overflow-hidden">
            <img
              src={currentLook.image}
              alt={currentLook.name}
              className="w-full h-full object-cover"
            />
            
            {/* Navigation Dots */}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
              {looks.map((_, index) => (
                <button
                  key={index}
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveLook(index);
                  }}
                  className={cn(
                    'w-3 h-3 rounded-full transition-all',
                    activeLook === index 
                      ? 'bg-white w-8' 
                      : 'bg-white/50 hover:bg-white/75'
                  )}
                />
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="space-y-8">
            <div>
              <span className="text-sm text-muted-foreground uppercase tracking-wider">
                Look {activeLook + 1} of {looks.length}
              </span>
              <h3 className="text-3xl font-bold mt-2 mb-3">{currentLook.name}</h3>
              <p className="text-lg text-muted-foreground">{currentLook.description}</p>
            </div>

            {/* Products in Look */}
            <div className="space-y-4">
              <h4 className="font-medium text-sm uppercase tracking-wider text-muted-foreground">
                Shop This Look
              </h4>
              {currentLook.products.map((product, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 bg-muted/50 rounded-lg hover:bg-muted transition-colors cursor-pointer"
                >
                  <div>
                    <span className="font-medium">{product.name}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-semibold">${product.price}</span>
                    <Button size="sm" variant="ghost">
                      <ShoppingBag className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-4">
              <Button className="flex-1 gap-2">
                Shop Complete Look
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button variant="outline">
                $
                {currentLook.products.reduce((sum, p) => sum + p.price, 0)}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Lookbook;
