import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { X, Package, Check, Minus, ShoppingCart, ArrowRight } from 'lucide-react';
import { useCompare } from '@/hooks/useCompare';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

interface CompareDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddToCart?: (product: { id: string; name: string; price: number; image: string }) => void;
}

export function CompareDrawer({ open, onOpenChange, onAddToCart }: CompareDrawerProps) {
  const { compareItems, removeFromCompare, clearCompare } = useCompare();

  const features = [
    { key: 'price', label: 'Price' },
    { key: 'description', label: 'Description' },
  ];

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="h-[85vh] overflow-hidden flex flex-col">
        <SheetHeader className="flex-shrink-0">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-xl font-semibold">
              Compare Products ({compareItems.length}/4)
            </SheetTitle>
            {compareItems.length > 0 && (
              <Button variant="ghost" size="sm" onClick={clearCompare}>
                Clear All
              </Button>
            )}
          </div>
        </SheetHeader>

        <div className="flex-1 overflow-auto mt-6">
          {compareItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <Package className="h-16 w-16 text-muted-foreground/30 mb-4" />
              <h3 className="text-lg font-medium mb-2">No products to compare</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Add products to compare their features side by side
              </p>
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Continue Shopping
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px]">
                <thead>
                  <tr>
                    <th className="text-left p-4 bg-muted/30 font-medium text-sm text-muted-foreground w-32">
                      Feature
                    </th>
                    {compareItems.map((product) => (
                      <th key={product.id} className="p-4 bg-muted/30 min-w-[200px]">
                        <div className="relative">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-background border"
                            onClick={() => removeFromCompare(product.id)}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                          <Link 
                            to={`/store/${product.storeSlug}/product/${product.slug}`}
                            className="block"
                            onClick={() => onOpenChange(false)}
                          >
                            <div className="aspect-square w-full max-w-[150px] mx-auto rounded-lg overflow-hidden bg-muted mb-3">
                              {product.images[0] ? (
                                <img 
                                  src={product.images[0]} 
                                  alt={product.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <Package className="h-8 w-8 text-muted-foreground" />
                                </div>
                              )}
                            </div>
                            <h3 className="font-medium text-sm line-clamp-2 hover:text-primary transition-colors">
                              {product.name}
                            </h3>
                          </Link>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {/* Price Row */}
                  <tr className="border-b">
                    <td className="p-4 font-medium text-sm">Price</td>
                    {compareItems.map((product) => (
                      <td key={product.id} className="p-4 text-center">
                        <div className="flex flex-col items-center gap-1">
                          <span className="text-lg font-bold text-primary">
                            ${product.price.toFixed(2)}
                          </span>
                          {product.compare_at_price && (
                            <span className="text-sm text-muted-foreground line-through">
                              ${product.compare_at_price.toFixed(2)}
                            </span>
                          )}
                        </div>
                      </td>
                    ))}
                  </tr>

                  {/* Savings Row */}
                  <tr className="border-b">
                    <td className="p-4 font-medium text-sm">Savings</td>
                    {compareItems.map((product) => {
                      const savings = product.compare_at_price 
                        ? product.compare_at_price - product.price 
                        : 0;
                      const percent = product.compare_at_price
                        ? Math.round((savings / product.compare_at_price) * 100)
                        : 0;
                      return (
                        <td key={product.id} className="p-4 text-center">
                          {savings > 0 ? (
                            <span className="text-sm font-medium text-green-600">
                              Save ${savings.toFixed(2)} ({percent}%)
                            </span>
                          ) : (
                            <Minus className="h-4 w-4 text-muted-foreground mx-auto" />
                          )}
                        </td>
                      );
                    })}
                  </tr>

                  {/* Description Row */}
                  <tr className="border-b">
                    <td className="p-4 font-medium text-sm">Description</td>
                    {compareItems.map((product) => (
                      <td key={product.id} className="p-4 text-center">
                        <p className="text-sm text-muted-foreground line-clamp-3">
                          {product.description || 'No description available'}
                        </p>
                      </td>
                    ))}
                  </tr>

                  {/* Add to Cart Row */}
                  <tr>
                    <td className="p-4 font-medium text-sm">Action</td>
                    {compareItems.map((product) => (
                      <td key={product.id} className="p-4 text-center">
                        <Button
                          size="sm"
                          className="w-full max-w-[150px]"
                          onClick={() => {
                            onAddToCart?.({
                              id: product.id,
                              name: product.name,
                              price: product.price,
                              image: product.images[0] || ''
                            });
                          }}
                        >
                          <ShoppingCart className="h-4 w-4 mr-2" />
                          Add to Cart
                        </Button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
