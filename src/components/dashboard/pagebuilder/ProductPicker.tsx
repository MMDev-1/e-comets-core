// Product Picker Component for PageBuilder
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { 
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter 
} from '@/components/ui/dialog';
import { Search, Package, X, GripVertical, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Product {
  id: string;
  name: string;
  price: number;
  images: any;
  is_active: boolean;
  sku?: string;
}

interface ProductPickerProps {
  storeId: string;
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  maxSelection?: number;
  label?: string;
}

export function ProductPicker({
  storeId,
  selectedIds,
  onChange,
  maxSelection = 50,
  label = 'Select Products',
}: ProductPickerProps) {
  const [open, setOpen] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [tempSelected, setTempSelected] = useState<string[]>(selectedIds);

  useEffect(() => {
    if (open) {
      fetchProducts();
      setTempSelected(selectedIds);
    }
  }, [open, storeId]);

  const fetchProducts = async () => {
    if (!storeId) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('products')
        .select('id, name, price, images, is_active, sku')
        .eq('store_id', storeId)
        .eq('is_active', true)
        .order('name');
      
      if (!error && data) {
        setProducts(data);
      }
    } catch (err) {
      console.error('Error fetching products:', err);
    }
    setLoading(false);
  };

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    (p.sku && p.sku.toLowerCase().includes(search.toLowerCase()))
  );

  const toggleProduct = (id: string) => {
    if (tempSelected.includes(id)) {
      setTempSelected(tempSelected.filter(s => s !== id));
    } else if (tempSelected.length < maxSelection) {
      setTempSelected([...tempSelected, id]);
    }
  };

  const handleConfirm = () => {
    onChange(tempSelected);
    setOpen(false);
  };

  const getProductImage = (product: Product) => {
    if (product.images && Array.isArray(product.images) && product.images.length > 0) {
      return product.images[0];
    }
    return null;
  };

  const selectedProducts = products.filter(p => selectedIds.includes(p.id));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-medium">{label}</Label>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" className="h-8">
              <Package className="h-3.5 w-3.5 mr-1.5" />
              Select Products
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[80vh]">
            <DialogHeader>
              <DialogTitle>Select Products</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search products..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
              
              <div className="text-xs text-muted-foreground">
                {tempSelected.length}/{maxSelection} selected
              </div>
              
              <ScrollArea className="h-[400px] border rounded-lg">
                {loading ? (
                  <div className="p-8 text-center text-muted-foreground">Loading products...</div>
                ) : filteredProducts.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground">No products found</div>
                ) : (
                  <div className="divide-y">
                    {filteredProducts.map((product) => {
                      const isSelected = tempSelected.includes(product.id);
                      const imageUrl = getProductImage(product);
                      
                      return (
                        <div
                          key={product.id}
                          className={cn(
                            "flex items-center gap-3 p-3 cursor-pointer hover:bg-muted/50 transition-colors",
                            isSelected && "bg-primary/5"
                          )}
                          onClick={() => toggleProduct(product.id)}
                        >
                          <Checkbox
                            checked={isSelected}
                            onCheckedChange={() => toggleProduct(product.id)}
                          />
                          <div className="h-12 w-12 rounded-md bg-muted flex items-center justify-center overflow-hidden flex-shrink-0">
                            {imageUrl ? (
                              <img src={imageUrl} alt="" className="h-full w-full object-cover" />
                            ) : (
                              <Package className="h-5 w-5 text-muted-foreground" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm truncate">{product.name}</p>
                            <p className="text-xs text-muted-foreground">
                              ${product.price.toFixed(2)}
                              {product.sku && <span className="ml-2">SKU: {product.sku}</span>}
                            </p>
                          </div>
                          {isSelected && (
                            <Check className="h-4 w-4 text-primary flex-shrink-0" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </ScrollArea>
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button onClick={handleConfirm}>
                Confirm Selection ({tempSelected.length})
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Selected Products Preview */}
      {selectedProducts.length > 0 ? (
        <div className="space-y-2">
          {selectedProducts.slice(0, 5).map((product) => (
            <div key={product.id} className="flex items-center gap-2 p-2 bg-muted/30 rounded-md">
              <GripVertical className="h-4 w-4 text-muted-foreground flex-shrink-0" />
              <div className="h-8 w-8 rounded bg-muted overflow-hidden flex-shrink-0">
                {getProductImage(product) ? (
                  <img src={getProductImage(product)} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="h-full w-full flex items-center justify-center">
                    <Package className="h-4 w-4 text-muted-foreground" />
                  </div>
                )}
              </div>
              <span className="text-sm truncate flex-1">{product.name}</span>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                onClick={() => onChange(selectedIds.filter(id => id !== product.id))}
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>
          ))}
          {selectedProducts.length > 5 && (
            <p className="text-xs text-muted-foreground text-center">
              +{selectedProducts.length - 5} more products
            </p>
          )}
        </div>
      ) : (
        <div className="p-4 border-2 border-dashed rounded-lg text-center">
          <p className="text-sm text-muted-foreground">No products selected</p>
          <p className="text-xs text-muted-foreground mt-1">
            Products will be pulled automatically from your catalog
          </p>
        </div>
      )}
    </div>
  );
}
