// Spec Comparison Section (Electronics)
// Compare product specifications side by side

import React from 'react';
import { Check, X, Minus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface SpecComparisonProps {
  settings: {
    title?: string;
    subtitle?: string;
    products?: Array<{
      name: string;
      image: string;
      price: number;
      featured?: boolean;
    }>;
    specs?: Array<{
      name: string;
      values: (string | boolean | null)[];
    }>;
  };
  isEditing?: boolean;
  onSelect?: () => void;
}

const demoProducts = [
  { name: 'Basic', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200', price: 99, featured: false },
  { name: 'Pro', image: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=200', price: 199, featured: true },
  { name: 'Elite', image: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=200', price: 299, featured: false },
];

const demoSpecs = [
  { name: 'Active Noise Cancellation', values: [false, true, true] },
  { name: 'Battery Life', values: ['20 hours', '30 hours', '40 hours'] },
  { name: 'Wireless Charging', values: [false, true, true] },
  { name: 'Water Resistance', values: ['IPX4', 'IPX5', 'IPX7'] },
  { name: 'Multi-Device Pairing', values: [false, false, true] },
  { name: 'Warranty', values: ['1 year', '2 years', '3 years'] },
];

export function SpecComparison({ settings, isEditing, onSelect }: SpecComparisonProps) {
  const {
    title = 'Compare Models',
    subtitle = 'Find the perfect fit for your needs',
    products = demoProducts,
    specs = demoSpecs,
  } = settings;

  const renderValue = (value: string | boolean | null) => {
    if (value === true) return <Check className="h-5 w-5 text-green-500 mx-auto" />;
    if (value === false) return <X className="h-5 w-5 text-muted-foreground/50 mx-auto" />;
    if (value === null) return <Minus className="h-5 w-5 text-muted-foreground/50 mx-auto" />;
    return <span className="text-sm">{value}</span>;
  };

  return (
    <section
      className={cn(
        'py-16 px-6 bg-muted/30',
        isEditing && 'cursor-pointer hover:ring-2 hover:ring-primary/50 transition-all'
      )}
      onClick={onSelect}
    >
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold mb-2">{title}</h2>
          <p className="text-muted-foreground">{subtitle}</p>
        </div>

        <div className="bg-card border rounded-2xl overflow-hidden">
          {/* Product Header */}
          <div className="grid grid-cols-4 border-b">
            <div className="p-4 bg-muted/50"></div>
            {products.map((product, index) => (
              <div
                key={index}
                className={cn(
                  'p-6 text-center',
                  product.featured && 'bg-primary/5 border-x border-primary/20'
                )}
              >
                {product.featured && (
                  <span className="inline-block px-3 py-1 text-xs font-medium bg-primary text-primary-foreground rounded-full mb-3">
                    Most Popular
                  </span>
                )}
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-20 h-20 object-contain mx-auto mb-3"
                />
                <h3 className="font-semibold mb-1">{product.name}</h3>
                <p className="text-2xl font-bold">${product.price}</p>
              </div>
            ))}
          </div>

          {/* Specs Rows */}
          {specs.map((spec, specIndex) => (
            <div
              key={specIndex}
              className={cn(
                'grid grid-cols-4',
                specIndex % 2 === 0 && 'bg-muted/30'
              )}
            >
              <div className="p-4 font-medium text-sm">{spec.name}</div>
              {spec.values.map((value, valueIndex) => (
                <div
                  key={valueIndex}
                  className={cn(
                    'p-4 text-center',
                    products[valueIndex]?.featured && 'bg-primary/5 border-x border-primary/20'
                  )}
                >
                  {renderValue(value)}
                </div>
              ))}
            </div>
          ))}

          {/* Action Row */}
          <div className="grid grid-cols-4 border-t">
            <div className="p-4"></div>
            {products.map((product, index) => (
              <div
                key={index}
                className={cn(
                  'p-6 text-center',
                  product.featured && 'bg-primary/5 border-x border-primary/20'
                )}
              >
                <Button
                  variant={product.featured ? 'default' : 'outline'}
                  className="w-full"
                >
                  Buy {product.name}
                </Button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default SpecComparison;
