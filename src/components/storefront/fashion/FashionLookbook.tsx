// Fashion Lookbook Section - Shoppable outfit layouts
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Product } from '@/themes/types';
import { useCart } from '@/hooks/useCart';
import { Plus, ShoppingBag, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LookbookItem {
  id: string;
  name: string;
  image: string;
  products: {
    product: Product;
    position: { x: number; y: number };
  }[];
}

interface FashionLookbookProps {
  storeSlug: string;
  title?: string;
  subtitle?: string;
  looks?: LookbookItem[];
}

// Demo lookbook data
const DEMO_LOOKS: LookbookItem[] = [
  {
    id: '1',
    name: 'Urban Chic',
    image: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=800',
    products: [
      {
        product: { id: 'p1', name: 'Oversized Blazer', slug: 'oversized-blazer', price: 189, images: ['https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=400'] },
        position: { x: 45, y: 25 },
      },
      {
        product: { id: 'p2', name: 'High-Waist Trousers', slug: 'high-waist-trousers', price: 129, images: ['https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=400'] },
        position: { x: 50, y: 60 },
      },
    ],
  },
  {
    id: '2',
    name: 'Weekend Casual',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800',
    products: [
      {
        product: { id: 'p3', name: 'Cashmere Sweater', slug: 'cashmere-sweater', price: 245, images: ['https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=400'] },
        position: { x: 50, y: 35 },
      },
      {
        product: { id: 'p4', name: 'Leather Bag', slug: 'leather-bag', price: 320, images: ['https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400'] },
        position: { x: 75, y: 55 },
      },
    ],
  },
  {
    id: '3',
    name: 'Evening Elegance',
    image: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=800',
    products: [
      {
        product: { id: 'p5', name: 'Silk Dress', slug: 'silk-dress', price: 425, images: ['https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400'] },
        position: { x: 50, y: 45 },
      },
    ],
  },
];

export function FashionLookbook({ 
  storeSlug, 
  title = 'Shop the Look', 
  subtitle = 'Get inspired by our curated outfits',
  looks = DEMO_LOOKS 
}: FashionLookbookProps) {
  const [currentLook, setCurrentLook] = useState(0);
  const [activeSpot, setActiveSpot] = useState<string | null>(null);
  const { addToCart } = useCart();

  const look = looks[currentLook];

  const handleAddToCart = (product: Product) => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.images[0] || '/placeholder.svg',
    });
  };

  return (
    <section className="py-16 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-3" style={{ fontFamily: 'var(--font-display)' }}>
            {title}
          </h2>
          <p className="text-muted-foreground">{subtitle}</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 items-start">
          {/* Lookbook Image with Hotspots */}
          <div className="relative aspect-[3/4] bg-muted overflow-hidden rounded-lg group">
            <img
              src={look.image}
              alt={look.name}
              className="w-full h-full object-cover"
            />

            {/* Hotspots */}
            {look.products.map((item, index) => (
              <button
                key={item.product.id}
                className={cn(
                  "absolute w-8 h-8 rounded-full bg-white shadow-lg flex items-center justify-center transition-all",
                  "hover:scale-110 hover:bg-primary hover:text-primary-foreground",
                  activeSpot === item.product.id && "bg-primary text-primary-foreground scale-110"
                )}
                style={{ left: `${item.position.x}%`, top: `${item.position.y}%`, transform: 'translate(-50%, -50%)' }}
                onClick={() => setActiveSpot(activeSpot === item.product.id ? null : item.product.id)}
              >
                <Plus className="h-4 w-4" />
              </button>
            ))}

            {/* Active Product Card */}
            {activeSpot && (
              <div className="absolute bottom-4 left-4 right-4 bg-background/95 backdrop-blur rounded-lg p-4 shadow-xl animate-in slide-in-from-bottom-2">
                {look.products.filter(p => p.product.id === activeSpot).map(item => (
                  <div key={item.product.id} className="flex gap-4">
                    <div className="w-16 h-20 bg-muted rounded overflow-hidden flex-shrink-0">
                      <img src={item.product.images[0]} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium">{item.product.name}</h4>
                      <p className="text-lg font-semibold">${item.product.price}</p>
                      <Button size="sm" className="mt-2" onClick={() => handleAddToCart(item.product)}>
                        <ShoppingBag className="h-4 w-4 mr-1" />
                        Add to Bag
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Navigation Arrows */}
            <button
              className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-background/80 hover:bg-background rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={() => setCurrentLook(i => (i - 1 + looks.length) % looks.length)}
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-background/80 hover:bg-background rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={() => setCurrentLook(i => (i + 1) % looks.length)}
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          {/* Products List */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <Badge variant="secondary" className="mb-2">Look {currentLook + 1}/{looks.length}</Badge>
                <h3 className="text-2xl font-bold">{look.name}</h3>
              </div>
              <div className="flex gap-2">
                {looks.map((_, i) => (
                  <button
                    key={i}
                    className={cn(
                      "w-3 h-3 rounded-full transition-colors",
                      i === currentLook ? "bg-primary" : "bg-muted-foreground/30 hover:bg-muted-foreground/50"
                    )}
                    onClick={() => setCurrentLook(i)}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-4">
              {look.products.map(item => (
                <div 
                  key={item.product.id} 
                  className={cn(
                    "flex gap-4 p-4 border rounded-lg transition-colors cursor-pointer",
                    activeSpot === item.product.id ? "border-primary bg-accent" : "hover:bg-muted/50"
                  )}
                  onClick={() => setActiveSpot(item.product.id)}
                >
                  <div className="w-20 h-24 bg-muted rounded overflow-hidden flex-shrink-0">
                    <img src={item.product.images[0]} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1">
                    <Link 
                      to={`/store/${storeSlug}/product/${item.product.slug}`}
                      className="font-medium hover:underline"
                    >
                      {item.product.name}
                    </Link>
                    <p className="text-lg font-semibold mt-1">${item.product.price}</p>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="mt-2"
                      onClick={(e) => { e.stopPropagation(); handleAddToCart(item.product); }}
                    >
                      <ShoppingBag className="h-4 w-4 mr-1" />
                      Quick Add
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            <Button className="w-full mt-6" size="lg" asChild>
              <Link to={`/store/${storeSlug}/products`}>
                Shop All Products
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
