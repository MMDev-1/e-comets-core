import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useStore } from '@/hooks/useStore';
import { isLaravelAuthEnabled } from '@/lib/laravelApi';
import {
  formatLaravelError,
  laravelDeleteProduct,
  laravelListCategories,
  laravelListProducts,
  laravelPatchProduct,
} from '@/lib/merchantApi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { Plus, Search, MoreHorizontal, Pencil, Trash2, Eye, Package, Upload, ShoppingBag } from 'lucide-react';
import { CSVImport } from './CSVImport';
import { ShopifyMigration } from './ShopifyMigration';

interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  compare_at_price: number | null;
  quantity: number;
  is_active: boolean;
  is_featured: boolean;
  images: string[];
  created_at: string;
  category_id: string | null;
}

interface Category {
  id: string;
  name: string;
}

function priceNum(value: number | string): number {
  return typeof value === 'string' ? parseFloat(value) || 0 : value;
}

function parseImageList(raw: unknown): string[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw.filter((item): item is string => typeof item === 'string');
}

export function ProductList() {
  const { store } = useStore();
  const { toast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [showImport, setShowImport] = useState(false);
  const [showShopifyMigration, setShowShopifyMigration] = useState(false);
  useEffect(() => {
    if (store) {
      fetchProducts();
      fetchCategories();
    }
  }, [store]);

  async function fetchProducts() {
    if (!store) return;

    if (isLaravelAuthEnabled()) {
      try {
        const rows = await laravelListProducts(store.id);
        setProducts(
          rows.map((p) => ({
            id: p.id,
            name: p.name,
            slug: p.slug,
            price: priceNum(p.price),
            compare_at_price:
              p.compare_at_price != null && p.compare_at_price !== ''
                ? priceNum(p.compare_at_price as number | string)
                : null,
            quantity: p.quantity,
            is_active: p.is_active,
            is_featured: p.is_featured,
            images: parseImageList(p.images),
            created_at: p.created_at ?? '',
            category_id: p.category_id ?? null,
          })),
        );
      } catch (e) {
        toast({
          variant: 'destructive',
          title: 'Error loading products',
          description: formatLaravelError(e),
        });
      }
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from('products')
      .select('id, name, slug, price, compare_at_price, quantity, is_active, is_featured, images, created_at, category_id')
      .eq('store_id', store.id)
      .order('created_at', { ascending: false });

    if (error) {
      toast({ variant: 'destructive', title: 'Error loading products', description: error.message });
    } else {
      setProducts((data || []).map(p => ({ ...p, images: (p.images as string[]) || [] })));
    }
    setLoading(false);
  }

  async function fetchCategories() {
    if (!store) return;
    if (isLaravelAuthEnabled()) {
      try {
        const rows = await laravelListCategories(store.id);
        setCategories(
          rows.filter((c) => c.is_active).map((c) => ({ id: c.id, name: c.name })),
        );
      } catch {
        setCategories([]);
      }
      return;
    }
    const { data } = await supabase
      .from('categories')
      .select('id, name')
      .eq('store_id', store.id)
      .eq('is_active', true)
      .order('name');
    setCategories(data || []);
  }

  async function deleteProduct(id: string) {
    if (!store) return;
    if (isLaravelAuthEnabled()) {
      try {
        await laravelDeleteProduct(store.id, id);
        setProducts(products.filter((p) => p.id !== id));
        toast({ title: 'Product deleted' });
      } catch (e) {
        toast({
          variant: 'destructive',
          title: 'Error deleting product',
          description: formatLaravelError(e),
        });
      }
      return;
    }
    const { error } = await supabase.from('products').delete().eq('id', id);

    if (error) {
      toast({ variant: 'destructive', title: 'Error deleting product', description: error.message });
    } else {
      setProducts(products.filter(p => p.id !== id));
      toast({ title: 'Product deleted' });
    }
  }

  async function toggleActive(id: string, currentStatus: boolean) {
    if (!store) return;
    if (isLaravelAuthEnabled()) {
      try {
        await laravelPatchProduct(store.id, id, { is_active: !currentStatus });
        setProducts(products.map((p) => (p.id === id ? { ...p, is_active: !currentStatus } : p)));
      } catch (e) {
        toast({
          variant: 'destructive',
          title: 'Error updating product',
          description: formatLaravelError(e),
        });
      }
      return;
    }
    const { error } = await supabase
      .from('products')
      .update({ is_active: !currentStatus })
      .eq('id', id);

    if (error) {
      toast({ variant: 'destructive', title: 'Error updating product', description: error.message });
    } else {
      setProducts(products.map(p => p.id === id ? { ...p, is_active: !currentStatus } : p));
    }
  }

  const getCategoryName = (categoryId: string | null) => {
    if (!categoryId) return null;
    return categories.find(c => c.id === categoryId)?.name;
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || 
      (categoryFilter === 'uncategorized' && !p.category_id) ||
      p.category_id === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Package className="h-8 w-8 animate-pulse text-muted-foreground" />
      </div>
    );
  }

  if (showShopifyMigration) {
    return <ShopifyMigration onBack={() => { setShowShopifyMigration(false); fetchProducts(); }} />;
  }

  if (showImport) {
    return <CSVImport type="products" onBack={() => { setShowImport(false); fetchProducts(); }} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Products</h2>
          <p className="text-muted-foreground">Manage your store inventory</p>
        </div>
        <div className="flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <Upload className="mr-2 h-4 w-4" />
                Import
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setShowImport(true)}>
                <Upload className="mr-2 h-4 w-4" />
                Import CSV
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setShowShopifyMigration(true)}>
                <ShoppingBag className="mr-2 h-4 w-4" />
                Shopify Migration
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button asChild>
            <Link to="/dashboard/products/new">
              <Plus className="mr-2 h-4 w-4" />
              Add Product
            </Link>
          </Button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent className="bg-popover border border-border z-50">
            <SelectItem value="all">All Categories</SelectItem>
            <SelectItem value="uncategorized">Uncategorized</SelectItem>
            {categories.map(cat => (
              <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-border rounded-lg">
          <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">No products yet</h3>
          <p className="text-muted-foreground mb-4">Get started by adding your first product</p>
          <Button asChild>
            <Link to="/dashboard/products/new">
              <Plus className="mr-2 h-4 w-4" />
              Add Product
            </Link>
          </Button>
        </div>
      ) : (
        <div className="border border-border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">Image</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Inventory</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts.map((product) => (
                <TableRow key={product.id}>
                  <TableCell>
                    <div className="h-12 w-12 rounded-md bg-muted flex items-center justify-center overflow-hidden">
                      {product.images?.[0] ? (
                        <img src={product.images[0]} alt={product.name} className="h-full w-full object-cover" />
                      ) : (
                        <Package className="h-5 w-5 text-muted-foreground" />
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium text-foreground">{product.name}</p>
                      {product.is_featured && (
                        <Badge variant="secondary" className="mt-1">Featured</Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-muted-foreground text-sm">
                      {getCategoryName(product.category_id) || '—'}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">${product.price.toFixed(2)}</span>
                      {product.compare_at_price && (
                        <span className="text-sm text-muted-foreground line-through">
                          ${product.compare_at_price.toFixed(2)}
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className={product.quantity <= 5 ? 'text-destructive' : ''}>
                      {product.quantity} in stock
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant={product.is_active ? 'default' : 'secondary'}>
                      {product.is_active ? 'Active' : 'Draft'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-popover border border-border z-50">
                        <DropdownMenuItem asChild>
                          <Link to={`/dashboard/products/${product.id}`}>
                            <Pencil className="mr-2 h-4 w-4" />
                            Edit
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => toggleActive(product.id, product.is_active)}>
                          <Eye className="mr-2 h-4 w-4" />
                          {product.is_active ? 'Set as Draft' : 'Publish'}
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => deleteProduct(product.id)}
                          className="text-destructive focus:text-destructive"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
