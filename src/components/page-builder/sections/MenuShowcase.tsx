// Menu Showcase Section (Food)
// Display menu items with categories

import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface MenuShowcaseProps {
  settings: {
    title?: string;
    subtitle?: string;
    categories?: string[];
    items?: Array<{
      name: string;
      description: string;
      price: number;
      image: string;
      category: string;
      tags?: string[];
    }>;
  };
  isEditing?: boolean;
  onSelect?: () => void;
}

const demoCategories = ['All', 'Appetizers', 'Main Course', 'Desserts'];

const demoItems = [
  { name: 'Truffle Risotto', description: 'Creamy arborio rice with black truffle and parmesan', price: 28, image: 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=400', category: 'Main Course', tags: ['Vegetarian'] },
  { name: 'Grilled Salmon', description: 'Atlantic salmon with lemon butter and seasonal vegetables', price: 32, image: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=400', category: 'Main Course', tags: ['Gluten-Free'] },
  { name: 'Burrata Salad', description: 'Fresh burrata with heirloom tomatoes and basil pesto', price: 18, image: 'https://images.unsplash.com/photo-1505253716362-afaea1d3d1af?w=400', category: 'Appetizers', tags: ['Vegetarian'] },
  { name: 'Tiramisu', description: 'Classic Italian dessert with mascarpone and espresso', price: 12, image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400', category: 'Desserts' },
];

export function MenuShowcase({ settings, isEditing, onSelect }: MenuShowcaseProps) {
  const [activeCategory, setActiveCategory] = useState('All');

  const {
    title = 'Our Menu',
    subtitle = 'Crafted with passion, served with love',
    categories = demoCategories,
    items = demoItems,
  } = settings;

  const filteredItems = activeCategory === 'All' 
    ? items 
    : items.filter(item => item.category === activeCategory);

  return (
    <section
      className={cn(
        'py-16 px-6',
        isEditing && 'cursor-pointer hover:ring-2 hover:ring-primary/50 transition-all'
      )}
      onClick={onSelect}
    >
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold mb-2">{title}</h2>
          <p className="text-muted-foreground">{subtitle}</p>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {categories.map((category) => (
            <Button
              key={category}
              variant={activeCategory === category ? 'default' : 'outline'}
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                setActiveCategory(category);
              }}
            >
              {category}
            </Button>
          ))}
        </div>

        {/* Menu Items */}
        <div className="grid gap-6 md:grid-cols-2">
          {filteredItems.map((item, index) => (
            <div
              key={index}
              className="flex gap-4 p-4 bg-card border rounded-xl hover:shadow-md transition-shadow"
            >
              <img
                src={item.image}
                alt={item.name}
                className="w-24 h-24 rounded-lg object-cover flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <h3 className="font-semibold truncate">{item.name}</h3>
                  <span className="font-bold text-lg whitespace-nowrap">${item.price}</span>
                </div>
                <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                  {item.description}
                </p>
                {item.tags && item.tags.length > 0 && (
                  <div className="flex gap-1 flex-wrap">
                    {item.tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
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

export default MenuShowcase;
