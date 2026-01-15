import { useState, useEffect } from 'react';
import { useStore } from '@/hooks/useStore';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Plus, Pencil, Trash2, Loader2, Percent, DollarSign, Calendar, Search, Tag, Layers, Package } from 'lucide-react';

interface PriceRule {
  id: string;
  name: string;
  description: string | null;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  applies_to: 'all' | 'category' | 'product';
  category_ids: string[];
  product_ids: string[];
  min_quantity: number;
  priority: number;
  starts_at: string | null;
  ends_at: string | null;
  is_active: boolean;
}

interface Category {
  id: string;
  name: string;
}

interface Product {
  id: string;
  name: string;
}

export function CatalogPriceRules() {
  const { store } = useStore();
  const { toast } = useToast();
  const [rules, setRules] = useState<PriceRule[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<PriceRule | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  
  const [form, setForm] = useState({
    name: '',
    description: '',
    discount_type: 'percentage' as 'percentage' | 'fixed',
    discount_value: '',
    applies_to: 'all' as 'all' | 'category' | 'product',
    category_ids: [] as string[],
    product_ids: [] as string[],
    min_quantity: '1',
    priority: '0',
    starts_at: '',
    ends_at: '',
    is_active: true,
  });

  useEffect(() => {
    if (store) fetchData();
  }, [store]);

  async function fetchData() {
    if (!store) return;
    setLoading(true);
    
    const [rulesRes, catsRes, prodsRes] = await Promise.all([
      supabase.from('catalog_price_rules').select('*').eq('store_id', store.id).order('priority', { ascending: false }),
      supabase.from('categories').select('id, name').eq('store_id', store.id).eq('is_active', true),
      supabase.from('products').select('id, name').eq('store_id', store.id).eq('is_active', true).limit(100),
    ]);
    
    setRules((rulesRes.data || []) as PriceRule[]);
    setCategories(catsRes.data || []);
    setProducts(prodsRes.data || []);
    setLoading(false);
  }

  function resetForm() {
    setForm({
      name: '',
      description: '',
      discount_type: 'percentage',
      discount_value: '',
      applies_to: 'all',
      category_ids: [],
      product_ids: [],
      min_quantity: '1',
      priority: '0',
      starts_at: '',
      ends_at: '',
      is_active: true,
    });
    setEditingRule(null);
  }

  function openEdit(rule: PriceRule) {
    setEditingRule(rule);
    setForm({
      name: rule.name,
      description: rule.description || '',
      discount_type: rule.discount_type,
      discount_value: rule.discount_value.toString(),
      applies_to: rule.applies_to,
      category_ids: rule.category_ids || [],
      product_ids: rule.product_ids || [],
      min_quantity: rule.min_quantity.toString(),
      priority: rule.priority.toString(),
      starts_at: rule.starts_at ? rule.starts_at.split('T')[0] : '',
      ends_at: rule.ends_at ? rule.ends_at.split('T')[0] : '',
      is_active: rule.is_active,
    });
    setDialogOpen(true);
  }

  async function handleSave() {
    if (!store || !form.name || !form.discount_value) {
      toast({ variant: 'destructive', title: 'Name and discount value are required' });
      return;
    }

    setSaving(true);
    const data = {
      store_id: store.id,
      name: form.name.trim(),
      description: form.description || null,
      discount_type: form.discount_type,
      discount_value: parseFloat(form.discount_value),
      applies_to: form.applies_to,
      category_ids: form.category_ids,
      product_ids: form.product_ids,
      min_quantity: parseInt(form.min_quantity) || 1,
      priority: parseInt(form.priority) || 0,
      starts_at: form.starts_at ? new Date(form.starts_at).toISOString() : null,
      ends_at: form.ends_at ? new Date(form.ends_at).toISOString() : null,
      is_active: form.is_active,
    };

    let error;
    if (editingRule) {
      ({ error } = await supabase.from('catalog_price_rules').update(data).eq('id', editingRule.id));
    } else {
      ({ error } = await supabase.from('catalog_price_rules').insert(data));
    }

    if (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } else {
      toast({ title: editingRule ? 'Rule updated' : 'Rule created' });
      setDialogOpen(false);
      resetForm();
      fetchData();
    }
    setSaving(false);
  }

  async function confirmDelete() {
    if (!deletingId) return;
    const { error } = await supabase.from('catalog_price_rules').delete().eq('id', deletingId);
    if (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } else {
      toast({ title: 'Rule deleted' });
      fetchData();
    }
    setDeleteDialogOpen(false);
    setDeletingId(null);
  }

  async function toggleActive(rule: PriceRule) {
    await supabase.from('catalog_price_rules').update({ is_active: !rule.is_active }).eq('id', rule.id);
    fetchData();
  }

  const filteredRules = rules.filter(r =>
    r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (r.description?.toLowerCase() || '').includes(searchQuery.toLowerCase())
  );

  const activeCount = rules.filter(r => r.is_active).length;
  const percentageCount = rules.filter(r => r.discount_type === 'percentage').length;

  if (loading) {
    return <div className="flex justify-center p-8"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Catalog Price Rules</h2>
          <p className="text-muted-foreground">Set automatic discounts for products and categories</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button><Plus className="mr-2 h-4 w-4" />Add Rule</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingRule ? 'Edit Price Rule' : 'Create Price Rule'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Rule Name *</Label>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Summer Sale 20% Off" />
              </div>
              
              <div className="space-y-2">
                <Label>Description</Label>
                <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Optional description" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Discount Type</Label>
                  <Select value={form.discount_type} onValueChange={(v: 'percentage' | 'fixed') => setForm({ ...form, discount_type: v })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="percentage"><span className="flex items-center gap-2"><Percent className="h-3 w-3" />Percentage</span></SelectItem>
                      <SelectItem value="fixed"><span className="flex items-center gap-2"><DollarSign className="h-3 w-3" />Fixed Amount</span></SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Discount Value *</Label>
                  <Input type="number" step="0.01" value={form.discount_value} onChange={(e) => setForm({ ...form, discount_value: e.target.value })} placeholder={form.discount_type === 'percentage' ? '20' : '10.00'} />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Applies To</Label>
                <Select value={form.applies_to} onValueChange={(v: 'all' | 'category' | 'product') => setForm({ ...form, applies_to: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Products</SelectItem>
                    <SelectItem value="category">Specific Categories</SelectItem>
                    <SelectItem value="product">Specific Products</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {form.applies_to === 'category' && (
                <div className="space-y-2">
                  <Label>Select Categories</Label>
                  <div className="flex flex-wrap gap-2 p-2 border rounded-md max-h-32 overflow-y-auto">
                    {categories.map(cat => (
                      <Badge 
                        key={cat.id} 
                        variant={form.category_ids.includes(cat.id) ? 'default' : 'outline'}
                        className="cursor-pointer"
                        onClick={() => {
                          const ids = form.category_ids.includes(cat.id) 
                            ? form.category_ids.filter(id => id !== cat.id)
                            : [...form.category_ids, cat.id];
                          setForm({ ...form, category_ids: ids });
                        }}
                      >
                        {cat.name}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {form.applies_to === 'product' && (
                <div className="space-y-2">
                  <Label>Select Products</Label>
                  <div className="flex flex-wrap gap-2 p-2 border rounded-md max-h-32 overflow-y-auto">
                    {products.map(prod => (
                      <Badge 
                        key={prod.id} 
                        variant={form.product_ids.includes(prod.id) ? 'default' : 'outline'}
                        className="cursor-pointer"
                        onClick={() => {
                          const ids = form.product_ids.includes(prod.id) 
                            ? form.product_ids.filter(id => id !== prod.id)
                            : [...form.product_ids, prod.id];
                          setForm({ ...form, product_ids: ids });
                        }}
                      >
                        {prod.name}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Min Quantity</Label>
                  <Input type="number" min="1" value={form.min_quantity} onChange={(e) => setForm({ ...form, min_quantity: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Priority</Label>
                  <Input type="number" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} placeholder="Higher = applied first" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="flex items-center gap-1"><Calendar className="h-3 w-3" />Start Date</Label>
                  <Input type="date" value={form.starts_at} onChange={(e) => setForm({ ...form, starts_at: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-1"><Calendar className="h-3 w-3" />End Date</Label>
                  <Input type="date" value={form.ends_at} onChange={(e) => setForm({ ...form, ends_at: e.target.value })} />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <Label>Active</Label>
                <Switch checked={form.is_active} onCheckedChange={(v) => setForm({ ...form, is_active: v })} />
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => { setDialogOpen(false); resetForm(); }}>Cancel</Button>
                <Button onClick={handleSave} disabled={saving}>
                  {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {editingRule ? 'Update' : 'Create'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center">
              <Layers className="h-6 w-6 text-muted-foreground" />
            </div>
            <div>
              <p className="text-2xl font-bold">{rules.length}</p>
              <p className="text-sm text-muted-foreground">Total Rules</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center">
              <Tag className="h-6 w-6 text-muted-foreground" />
            </div>
            <div>
              <p className="text-2xl font-bold">{activeCount}</p>
              <p className="text-sm text-muted-foreground">Active Rules</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center">
              <Percent className="h-6 w-6 text-muted-foreground" />
            </div>
            <div>
              <p className="text-2xl font-bold">{percentageCount}</p>
              <p className="text-sm text-muted-foreground">Percentage Discounts</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search rules..."
          className="pl-10"
        />
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Discount</TableHead>
              <TableHead>Applies To</TableHead>
              <TableHead>Schedule</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-[100px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredRules.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                  {rules.length === 0 ? 'No price rules yet. Create one to get started.' : 'No rules match your search.'}
                </TableCell>
              </TableRow>
            ) : (
              filteredRules.map(rule => (
                <TableRow key={rule.id}>
                  <TableCell>
                    <div>
                      <span className="font-medium">{rule.name}</span>
                      {rule.description && (
                        <p className="text-xs text-muted-foreground">{rule.description}</p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {rule.discount_type === 'percentage' ? `${rule.discount_value}% off` : `$${rule.discount_value} off`}
                    </Badge>
                  </TableCell>
                  <TableCell className="capitalize">{rule.applies_to}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {rule.starts_at || rule.ends_at ? (
                      <>
                        {rule.starts_at && new Date(rule.starts_at).toLocaleDateString()}
                        {rule.starts_at && rule.ends_at && ' - '}
                        {rule.ends_at && new Date(rule.ends_at).toLocaleDateString()}
                      </>
                    ) : 'Always'}
                  </TableCell>
                  <TableCell>
                    <Switch checked={rule.is_active} onCheckedChange={() => toggleActive(rule)} />
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(rule)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="text-destructive hover:text-destructive" 
                        onClick={() => { setDeletingId(rule.id); setDeleteDialogOpen(true); }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Price Rule?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The price rule will be permanently deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}