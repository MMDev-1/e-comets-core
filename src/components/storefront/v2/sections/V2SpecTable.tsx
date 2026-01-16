// V2 Spec Table - Electronics product comparison and specifications
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Check, X, Minus, Info, ChevronDown, ChevronUp, ShoppingCart } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface SpecCategory {
  name: string;
  specs: {
    label: string;
    tooltip?: string;
    values: (string | boolean | number | null)[];
  }[];
}

interface CompareProduct {
  id: string;
  name: string;
  image: string;
  price: number;
  compareAtPrice?: number;
  rating?: number;
  badge?: string;
}

export interface V2SpecTableProps {
  title?: string;
  subtitle?: string;
  products: CompareProduct[];
  categories: SpecCategory[];
  highlightDifferences?: boolean;
  stickyHeader?: boolean;
  showPricing?: boolean;
  showRatings?: boolean;
  onAddToCart?: (productId: string) => void;
  className?: string;
}

const defaultProducts: CompareProduct[] = [
  { id: '1', name: 'Pro Max 15', image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=300', price: 1199, compareAtPrice: 1299, rating: 4.8, badge: 'Best Seller' },
  { id: '2', name: 'Pro 15', image: 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=300', price: 999, rating: 4.6 },
  { id: '3', name: 'Standard 15', image: 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=300', price: 799, rating: 4.4 },
];

const defaultCategories: SpecCategory[] = [
  {
    name: 'Display',
    specs: [
      { label: 'Screen Size', values: ['6.7"', '6.1"', '6.1"'] },
      { label: 'Resolution', tooltip: 'Pixel density', values: ['2796x1290', '2556x1179', '2532x1170'] },
      { label: 'ProMotion', tooltip: '120Hz refresh rate', values: [true, true, false] },
      { label: 'Always-On Display', values: [true, false, false] },
    ],
  },
  {
    name: 'Performance',
    specs: [
      { label: 'Chip', values: ['A17 Pro', 'A17 Pro', 'A16'] },
      { label: 'RAM', values: ['8GB', '6GB', '6GB'] },
      { label: 'Neural Engine', values: ['16-core', '16-core', '16-core'] },
    ],
  },
  {
    name: 'Camera',
    specs: [
      { label: 'Main Camera', values: ['48MP', '48MP', '12MP'] },
      { label: 'Telephoto', values: ['5x Optical', '3x Optical', null] },
      { label: 'Ultra Wide', values: [true, true, true] },
      { label: '4K Video', tooltip: 'ProRes & Log recording', values: ['ProRes', true, true] },
    ],
  },
  {
    name: 'Battery & Power',
    specs: [
      { label: 'Battery Life', values: ['29 hours', '23 hours', '20 hours'] },
      { label: 'Fast Charging', values: [true, true, true] },
      { label: 'MagSafe', values: [true, true, true] },
    ],
  },
];

export function V2SpecTable({
  title = 'Compare Models',
  subtitle = 'Find the perfect device for your needs',
  products = defaultProducts,
  categories = defaultCategories,
  highlightDifferences = true,
  stickyHeader = true,
  showPricing = true,
  showRatings = true,
  onAddToCart,
  className,
}: V2SpecTableProps) {
  const [expandedCategories, setExpandedCategories] = useState<string[]>(
    categories.map((c) => c.name)
  );
  const [activeTab, setActiveTab] = useState('all');

  const toggleCategory = (name: string) => {
    setExpandedCategories((prev) =>
      prev.includes(name) ? prev.filter((c) => c !== name) : [...prev, name]
    );
  };

  const renderValue = (value: string | boolean | number | null, allValues: (string | boolean | number | null)[]) => {
    // Check if this value is different from others (for highlighting)
    const isDifferent = highlightDifferences && new Set(allValues).size > 1;

    if (value === null || value === undefined) {
      return (
        <span className="text-muted-foreground">
          <Minus className="h-4 w-4" />
        </span>
      );
    }

    if (typeof value === 'boolean') {
      return value ? (
        <span className={cn('text-green-600', isDifferent && 'font-semibold')}>
          <Check className="h-5 w-5" />
        </span>
      ) : (
        <span className="text-muted-foreground">
          <X className="h-4 w-4" />
        </span>
      );
    }

    return (
      <span className={cn(isDifferent && 'font-semibold text-foreground')}>
        {value}
      </span>
    );
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-1">
        <div className="flex">
          {[...Array(5)].map((_, i) => (
            <svg
              key={i}
              className={cn(
                'w-4 h-4',
                i < Math.floor(rating) ? 'text-yellow-400' : 'text-muted'
              )}
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          ))}
        </div>
        <span className="text-sm text-muted-foreground">{rating}</span>
      </div>
    );
  };

  return (
    <section className={cn('py-16', className)}>
      <div className="container mx-auto px-4">
        {/* Header */}
        {(title || subtitle) && (
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            {subtitle && (
              <p className="text-sm font-medium text-primary mb-2 uppercase tracking-wider">
                {subtitle}
              </p>
            )}
            {title && (
              <h2 className="text-3xl md:text-4xl font-bold">{title}</h2>
            )}
          </motion.div>
        )}

        {/* Category Filter Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-8">
          <TabsList className="flex-wrap h-auto gap-2 bg-transparent justify-center">
            <TabsTrigger value="all" className="rounded-full">All Specs</TabsTrigger>
            {categories.map((cat) => (
              <TabsTrigger key={cat.name} value={cat.name} className="rounded-full">
                {cat.name}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        {/* Comparison Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px]">
            {/* Product Header */}
            <thead className={cn(stickyHeader && 'sticky top-0 z-10 bg-background/95 backdrop-blur')}>
              <tr>
                <th className="text-left p-4 w-48" />
                {products.map((product, index) => (
                  <th key={product.id} className="p-4 text-center">
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: index * 0.1 }}
                      className="space-y-3"
                    >
                      {product.badge && (
                        <Badge className="mb-2">{product.badge}</Badge>
                      )}
                      <div className="relative mx-auto w-24 h-24 rounded-xl bg-muted p-2">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <h3 className="font-semibold">{product.name}</h3>
                      
                      {showRatings && product.rating && renderStars(product.rating)}
                      
                      {showPricing && (
                        <div className="flex items-center justify-center gap-2">
                          <span className="text-xl font-bold">${product.price}</span>
                          {product.compareAtPrice && (
                            <span className="text-sm text-muted-foreground line-through">
                              ${product.compareAtPrice}
                            </span>
                          )}
                        </div>
                      )}
                      
                      <Button
                        size="sm"
                        className="w-full"
                        onClick={() => onAddToCart?.(product.id)}
                      >
                        <ShoppingCart className="h-4 w-4 mr-2" />
                        Add to Cart
                      </Button>
                    </motion.div>
                  </th>
                ))}
              </tr>
            </thead>

            {/* Spec Categories */}
            <tbody>
              {categories
                .filter((cat) => activeTab === 'all' || activeTab === cat.name)
                .map((category) => (
                  <React.Fragment key={category.name}>
                    {/* Category Header */}
                    <tr>
                      <td
                        colSpan={products.length + 1}
                        className="pt-6 pb-2"
                      >
                        <button
                          onClick={() => toggleCategory(category.name)}
                          className="flex items-center gap-2 font-semibold text-lg hover:text-primary transition-colors"
                        >
                          {expandedCategories.includes(category.name) ? (
                            <ChevronUp className="h-5 w-5" />
                          ) : (
                            <ChevronDown className="h-5 w-5" />
                          )}
                          {category.name}
                        </button>
                      </td>
                    </tr>

                    {/* Spec Rows */}
                    {expandedCategories.includes(category.name) &&
                      category.specs.map((spec, specIndex) => (
                        <motion.tr
                          key={spec.label}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: specIndex * 0.05 }}
                          className="border-b border-border/50 hover:bg-muted/30 transition-colors"
                        >
                          <td className="p-4 text-sm font-medium">
                            <TooltipProvider>
                              <div className="flex items-center gap-1">
                                {spec.label}
                                {spec.tooltip && (
                                  <Tooltip>
                                    <TooltipTrigger>
                                      <Info className="h-3.5 w-3.5 text-muted-foreground" />
                                    </TooltipTrigger>
                                    <TooltipContent>{spec.tooltip}</TooltipContent>
                                  </Tooltip>
                                )}
                              </div>
                            </TooltipProvider>
                          </td>
                          {spec.values.map((value, valueIndex) => (
                            <td key={valueIndex} className="p-4 text-center text-sm">
                              {renderValue(value, spec.values)}
                            </td>
                          ))}
                        </motion.tr>
                      ))}
                  </React.Fragment>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export default V2SpecTable;
