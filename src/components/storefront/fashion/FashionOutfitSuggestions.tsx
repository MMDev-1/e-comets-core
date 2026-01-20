// Fashion Outfit Suggestions - "Complete the Look" component
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Product } from '@/themes/types';
import { useCart } from '@/hooks/useCart';
import { ShoppingBag, Plus, Sparkles, Check } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

interface FashionOutfitSuggestionsProps {
  mainProduct: Product;
  suggestedProducts: Product[];
  storeSlug: string;
}

export function FashionOutfitSuggestions({ mainProduct, suggestedProducts, storeSlug }: FashionOutfitSuggestionsProps) {
  const [selectedProducts, setSelectedProducts] = useState<Set<string>>(new Set([mainProduct.id]));
  const { addToCart } = useCart();

  const toggleProduct = (productId: string) => {
    const newSelected = new Set(selectedProducts);
    if (productId === mainProduct.id) return; // Can't deselect main product
    if (newSelected.has(productId)) {
      newSelected.delete(productId);
    } else {
      newSelected.add(productId);
    }
    setSelectedProducts(newSelected);
  };

  const allProducts = [mainProduct, ...suggestedProducts];
  const selectedProductsList = allProducts.filter(p => selectedProducts.has(p.id));
  const totalPrice = selectedProductsList.reduce((sum, p) => sum + p.price, 0);
  const savings = selectedProductsList.length > 1 ? totalPrice * 0.1 : 0; // 10% bundle discount

  const handleAddBundle = () => {
    selectedProductsList.forEach(product => {
      addToCart({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.images[0] || '/placeholder.svg',
      });
    });
  };

  return (
    <section className="py-12 border-t">
      <div className="flex items-center gap-2 mb-6">
        <Sparkles className="h-5 w-5 text-primary" />
        <h2 className="text-2xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
          Complete the Look
        </h2>
      </div>

      <div className="grid lg:grid-cols-4 gap-6">
        {/* Product Selection */}
        <div className="lg:col-span-3 space-y-4">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Main Product (Always Selected) */}
            <Card className="border-primary bg-accent/30">
              <CardContent className="p-4">
                <div className="relative">
                  <Badge className="absolute top-2 left-2 z-10">Current Item</Badge>
                  <div className="aspect-[3/4] bg-muted rounded-lg overflow-hidden mb-3">
                    <img
                      src={mainProduct.images[0] || '/placeholder.svg'}
                      alt={mainProduct.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <h3 className="font-medium line-clamp-1">{mainProduct.name}</h3>
                <p className="text-lg font-semibold">${mainProduct.price.toFixed(2)}</p>
              </CardContent>
            </Card>

            {/* Suggested Products */}
            {suggestedProducts.map(product => {
              const isSelected = selectedProducts.has(product.id);
              return (
                <Card 
                  key={product.id}
                  className={cn(
                    "cursor-pointer transition-all hover:shadow-md",
                    isSelected && "border-primary bg-accent/30"
                  )}
                  onClick={() => toggleProduct(product.id)}
                >
                  <CardContent className="p-4">
                    <div className="relative">
                      {/* Selection Indicator */}
                      <button
                        className={cn(
                          "absolute top-2 right-2 z-10 w-6 h-6 rounded-full flex items-center justify-center transition-colors",
                          isSelected 
                            ? "bg-primary text-primary-foreground" 
                            : "bg-background border hover:bg-muted"
                        )}
                      >
                        {isSelected ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                      </button>
                      
                      <Badge variant="secondary" className="absolute top-2 left-2 z-10">
                        Add to Outfit
                      </Badge>
                      
                      <div className="aspect-[3/4] bg-muted rounded-lg overflow-hidden mb-3">
                        <img
                          src={product.images[0] || '/placeholder.svg'}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                    
                    <Link 
                      to={`/store/${storeSlug}/product/${product.slug}`}
                      className="font-medium line-clamp-1 hover:underline"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {product.name}
                    </Link>
                    <p className="text-lg font-semibold">${product.price.toFixed(2)}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Bundle Summary */}
        <div className="lg:col-span-1">
          <Card className="sticky top-24">
            <CardContent className="p-4">
              <h3 className="font-semibold mb-4">Your Outfit</h3>
              
              <div className="space-y-3 mb-4">
                {selectedProductsList.map(product => (
                  <div key={product.id} className="flex items-center gap-3">
                    <div className="w-12 h-14 bg-muted rounded overflow-hidden flex-shrink-0">
                      <img
                        src={product.images[0] || '/placeholder.svg'}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium line-clamp-1">{product.name}</p>
                      <p className="text-sm">${product.price.toFixed(2)}</p>
                    </div>
                    {product.id !== mainProduct.id && (
                      <button
                        onClick={() => toggleProduct(product.id)}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        ×
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal ({selectedProductsList.length} items)</span>
                  <span>${totalPrice.toFixed(2)}</span>
                </div>
                {savings > 0 && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span>Bundle Discount (10%)</span>
                    <span>-${savings.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between font-semibold">
                  <span>Total</span>
                  <span>${(totalPrice - savings).toFixed(2)}</span>
                </div>
              </div>

              <Button className="w-full mt-4" onClick={handleAddBundle}>
                <ShoppingBag className="h-4 w-4 mr-2" />
                Add {selectedProductsList.length > 1 ? 'Bundle' : 'to Bag'}
              </Button>

              {selectedProductsList.length > 1 && savings > 0 && (
                <p className="text-xs text-center text-green-600 mt-2">
                  You save ${savings.toFixed(2)} with this outfit!
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
