// Room Visualizer Section (Home)
// Show products in room context

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface RoomVisualizerProps {
  settings: {
    title?: string;
    subtitle?: string;
    rooms?: Array<{
      name: string;
      image: string;
      products?: Array<{
        name: string;
        price: number;
        x: number;
        y: number;
      }>;
    }>;
  };
  isEditing?: boolean;
  onSelect?: () => void;
}

const demoRooms = [
  {
    name: 'Living Room',
    image: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=800',
    products: [
      { name: 'Modern Sofa', price: 1299, x: 30, y: 60 },
      { name: 'Floor Lamp', price: 189, x: 75, y: 40 },
      { name: 'Coffee Table', price: 449, x: 45, y: 75 },
    ],
  },
  {
    name: 'Bedroom',
    image: 'https://images.unsplash.com/photo-1617325247661-675ab4b64ae2?w=800',
    products: [
      { name: 'King Bed Frame', price: 899, x: 50, y: 55 },
      { name: 'Nightstand', price: 249, x: 15, y: 50 },
    ],
  },
  {
    name: 'Dining Room',
    image: 'https://images.unsplash.com/photo-1617806118233-18e1de247200?w=800',
    products: [
      { name: 'Dining Table', price: 799, x: 50, y: 60 },
      { name: 'Dining Chairs (Set of 4)', price: 599, x: 35, y: 65 },
    ],
  },
];

export function RoomVisualizer({ settings, isEditing, onSelect }: RoomVisualizerProps) {
  const [activeRoom, setActiveRoom] = useState(0);
  const [activeProduct, setActiveProduct] = useState<number | null>(null);

  const {
    title = 'Shop the Room',
    subtitle = 'Click on items to see details and add to cart',
    rooms = demoRooms,
  } = settings;

  const currentRoom = rooms[activeRoom];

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

        {/* Room Selector */}
        <div className="flex justify-center gap-2 mb-6">
          {rooms.map((room, index) => (
            <Button
              key={index}
              variant={activeRoom === index ? 'default' : 'outline'}
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                setActiveRoom(index);
                setActiveProduct(null);
              }}
            >
              {room.name}
            </Button>
          ))}
        </div>

        {/* Room Image with Hotspots */}
        <div className="relative rounded-2xl overflow-hidden">
          <img
            src={currentRoom.image}
            alt={currentRoom.name}
            className="w-full aspect-[16/9] object-cover"
          />

          {/* Product Hotspots */}
          {currentRoom.products?.map((product, index) => (
            <button
              key={index}
              onClick={(e) => {
                e.stopPropagation();
                setActiveProduct(activeProduct === index ? null : index);
              }}
              className={cn(
                'absolute w-8 h-8 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-lg transition-all',
                activeProduct === index 
                  ? 'bg-primary scale-125' 
                  : 'bg-white/80 hover:bg-primary hover:scale-110'
              )}
              style={{ left: `${product.x}%`, top: `${product.y}%` }}
            >
              <span className={cn(
                'absolute inset-0 flex items-center justify-center text-sm font-bold',
                activeProduct === index ? 'text-white' : 'text-foreground'
              )}>
                +
              </span>
            </button>
          ))}

          {/* Product Info Popup */}
          {activeProduct !== null && currentRoom.products?.[activeProduct] && (
            <div
              className="absolute bg-card border rounded-lg shadow-xl p-4 min-w-[200px] z-10"
              style={{
                left: `${Math.min(currentRoom.products[activeProduct].x, 70)}%`,
                top: `${Math.max(currentRoom.products[activeProduct].y - 20, 10)}%`,
              }}
            >
              <h4 className="font-semibold mb-1">
                {currentRoom.products[activeProduct].name}
              </h4>
              <p className="text-lg font-bold mb-3">
                ${currentRoom.products[activeProduct].price}
              </p>
              <Button size="sm" className="w-full">
                Add to Cart
              </Button>
            </div>
          )}
        </div>

        {/* Product List */}
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          {currentRoom.products?.map((product, index) => (
            <div
              key={index}
              onClick={(e) => {
                e.stopPropagation();
                setActiveProduct(index);
              }}
              className={cn(
                'p-4 rounded-lg border cursor-pointer transition-all',
                activeProduct === index 
                  ? 'border-primary bg-primary/5' 
                  : 'hover:border-primary/50'
              )}
            >
              <h4 className="font-medium truncate">{product.name}</h4>
              <p className="text-primary font-semibold">${product.price}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default RoomVisualizer;
