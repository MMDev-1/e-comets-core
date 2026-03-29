import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useStore } from '@/hooks/useStore';
import { isLaravelAuthEnabled } from '@/lib/laravelApi';
import {
  formatLaravelError,
  laravelCreateManualOrder,
  laravelListCustomers,
  laravelListProducts,
} from '@/lib/merchantApi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Plus, Trash2, Search } from 'lucide-react';

interface Customer {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
}

interface Product {
  id: string;
  name: string;
  price: number;
  sku: string | null;
}

interface OrderItem {
  product_id: string;
  name: string;
  quantity: number;
  unit_price: number;
  sku: string | null;
}

interface CreateOrderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function CreateOrderDialog({ open, onOpenChange, onSuccess }: CreateOrderDialogProps) {
  const { store } = useStore();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<string>('');
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [notes, setNotes] = useState('');
  const [productSearch, setProductSearch] = useState('');

  useEffect(() => {
    if (open && store) {
      fetchData();
    }
  }, [open, store]);

  async function fetchData() {
    if (!store) return;

    if (isLaravelAuthEnabled()) {
      try {
        const [custRows, prodRows] = await Promise.all([
          laravelListCustomers(store.id),
          laravelListProducts(store.id),
        ]);
        setCustomers(
          custRows.map((c) => ({
            id: c.id,
            email: c.email,
            first_name: c.first_name,
            last_name: c.last_name,
          })),
        );
        setProducts(
          prodRows
            .filter((p) => p.is_active)
            .map((p) => ({
              id: p.id,
              name: p.name,
              price: typeof p.price === 'string' ? parseFloat(p.price) || 0 : p.price,
              sku: (p.sku as string | null) ?? null,
            })),
        );
      } catch (e) {
        toast({
          variant: 'destructive',
          title: 'Failed to load data',
          description: formatLaravelError(e),
        });
      }
      return;
    }

    const [customersRes, productsRes] = await Promise.all([
      supabase.from('customers').select('id, email, first_name, last_name').eq('store_id', store.id),
      supabase.from('products').select('id, name, price, sku').eq('store_id', store.id).eq('is_active', true),
    ]);

    setCustomers(customersRes.data || []);
    setProducts(productsRes.data || []);
  }

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
    p.sku?.toLowerCase().includes(productSearch.toLowerCase())
  );

  const addProduct = (product: Product) => {
    const existing = orderItems.find(i => i.product_id === product.id);
    if (existing) {
      setOrderItems(orderItems.map(i =>
        i.product_id === product.id ? { ...i, quantity: i.quantity + 1 } : i
      ));
    } else {
      setOrderItems([...orderItems, {
        product_id: product.id,
        name: product.name,
        quantity: 1,
        unit_price: product.price,
        sku: product.sku,
      }]);
    }
    setProductSearch('');
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      setOrderItems(orderItems.filter(i => i.product_id !== productId));
    } else {
      setOrderItems(orderItems.map(i =>
        i.product_id === productId ? { ...i, quantity } : i
      ));
    }
  };

  const removeItem = (productId: string) => {
    setOrderItems(orderItems.filter(i => i.product_id !== productId));
  };

  const subtotal = orderItems.reduce((sum, item) => sum + (item.unit_price * item.quantity), 0);
  const total = subtotal;

  const generateOrderNumber = () => {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `ORD-${timestamp}-${random}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!store || orderItems.length === 0) {
      toast({ variant: 'destructive', title: 'Error', description: 'Please add at least one product.' });
      return;
    }

    setLoading(true);
    try {
      if (isLaravelAuthEnabled()) {
        const created = await laravelCreateManualOrder(store.id, {
          customer_id: selectedCustomer || null,
          notes: notes || null,
          items: orderItems.map((item) => ({
            product_id: item.product_id,
            quantity: item.quantity,
            unit_price: item.unit_price,
            name: item.name,
            sku: item.sku,
          })),
        });
        toast({
          title: 'Order created',
          description: `Order ${created.order_number} has been created.`,
        });
      } else {
        const { data: order, error: orderError } = await supabase
          .from('orders')
          .insert({
            store_id: store.id,
            order_number: generateOrderNumber(),
            customer_id: selectedCustomer || null,
            status: 'pending',
            subtotal,
            total,
            notes: notes || null,
          })
          .select()
          .single();

        if (orderError) throw orderError;

        const { error: itemsError } = await supabase
          .from('order_items')
          .insert(orderItems.map(item => ({
            order_id: order.id,
            product_id: item.product_id,
            name: item.name,
            quantity: item.quantity,
            unit_price: item.unit_price,
            total: item.unit_price * item.quantity,
            sku: item.sku,
          })));

        if (itemsError) throw itemsError;

        toast({ title: 'Order created', description: `Order ${order.order_number} has been created.` });
      }
      
      // Reset form
      setSelectedCustomer('');
      setOrderItems([]);
      setNotes('');
      onSuccess();
      onOpenChange(false);
    } catch (error: unknown) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: formatLaravelError(error),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Order</DialogTitle>
          <DialogDescription>
            Manually create an order for a customer.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Customer Selection */}
          <div className="space-y-2">
            <Label>Customer (optional)</Label>
            <Select value={selectedCustomer} onValueChange={(v) => setSelectedCustomer(v === 'guest' ? '' : v)}>
              <SelectTrigger>
                <SelectValue placeholder="Select a customer or leave empty for guest order" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="guest">Guest Order</SelectItem>
                {customers.map((customer) => (
                  <SelectItem key={customer.id} value={customer.id}>
                    {customer.first_name} {customer.last_name} ({customer.email})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Product Search & Add */}
          <div className="space-y-2">
            <Label>Add Products</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search products by name or SKU..."
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            {productSearch && (
              <div className="border rounded-lg max-h-48 overflow-y-auto">
                {filteredProducts.length === 0 ? (
                  <p className="p-3 text-sm text-muted-foreground">No products found</p>
                ) : (
                  filteredProducts.slice(0, 10).map((product) => (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => addProduct(product)}
                      className="w-full flex items-center justify-between p-3 hover:bg-muted text-left border-b last:border-b-0"
                    >
                      <div>
                        <p className="font-medium text-sm">{product.name}</p>
                        {product.sku && <p className="text-xs text-muted-foreground">SKU: {product.sku}</p>}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">${product.price.toFixed(2)}</span>
                        <Plus className="h-4 w-4 text-primary" />
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Order Items */}
          {orderItems.length > 0 && (
            <div className="space-y-2">
              <Label>Order Items</Label>
              <div className="border rounded-lg divide-y">
                {orderItems.map((item) => (
                  <div key={item.product_id} className="flex items-center justify-between p-3">
                    <div className="flex-1">
                      <p className="font-medium text-sm">{item.name}</p>
                      <p className="text-xs text-muted-foreground">${item.unit_price.toFixed(2)} each</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => updateQuantity(item.product_id, parseInt(e.target.value) || 0)}
                        className="w-20 h-8"
                      />
                      <span className="text-sm font-medium w-20 text-right">
                        ${(item.unit_price * item.quantity).toFixed(2)}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeItem(item.product_id)}
                        className="h-8 w-8 text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Order Summary */}
          {orderItems.length > 0 && (
            <div className="bg-muted/50 rounded-lg p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-semibold">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>
          )}

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Order Notes</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any special instructions or notes..."
              rows={2}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading || orderItems.length === 0}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Order
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}