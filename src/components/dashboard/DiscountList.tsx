import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useStore } from '@/hooks/useStore';
import { isLaravelAuthEnabled } from '@/lib/laravelApi';
import {
  formatLaravelError,
  laravelCreateDiscount,
  laravelDeleteDiscount,
  laravelListDiscounts,
  laravelUpdateDiscount,
} from '@/lib/merchantApi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Plus, Tag, Trash2, Loader2, Search, Pencil, Percent, DollarSign, Calendar } from 'lucide-react';
import { format } from 'date-fns';

interface DiscountCode {
  id: string;
  code: string;
  description: string | null;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  minimum_order: number | null;
  max_uses: number | null;
  used_count: number;
  starts_at: string | null;
  ends_at: string | null;
  is_active: boolean;
  created_at: string;
}

export function DiscountList() {
  const { store } = useStore();
  const { toast } = useToast();
  const [discounts, setDiscounts] = useState<DiscountCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingDiscount, setEditingDiscount] = useState<DiscountCode | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [form, setForm] = useState({
    code: '',
    description: '',
    discount_type: 'percentage' as 'percentage' | 'fixed',
    discount_value: '',
    minimum_order: '',
    max_uses: '',
    starts_at: '',
    ends_at: '',
    is_active: true,
  });

  useEffect(() => {
    if (store) fetchDiscounts();
  }, [store]);

  async function fetchDiscounts() {
    if (!store) return;

    if (isLaravelAuthEnabled()) {
      try {
        const rows = await laravelListDiscounts(store.id);
        setDiscounts(
          rows.map((d) => ({
            id: d.id,
            code: d.code,
            description: (d.description as string | null) ?? null,
            discount_type:
              d.discount_type === 'fixed' ? 'fixed' : ('percentage' as const),
            discount_value:
              typeof d.discount_value === 'string'
                ? parseFloat(d.discount_value)
                : Number(d.discount_value),
            minimum_order:
              d.minimum_order != null
                ? typeof d.minimum_order === 'string'
                  ? parseFloat(d.minimum_order)
                  : Number(d.minimum_order)
                : null,
            max_uses: (d.max_uses as number | null) ?? null,
            used_count: Number(d.used_count ?? 0),
            starts_at: (d.starts_at as string | null) ?? null,
            ends_at: (d.ends_at as string | null) ?? null,
            is_active: Boolean(d.is_active),
            created_at: (d.created_at as string) ?? '',
          })),
        );
      } catch (e) {
        toast({
          variant: 'destructive',
          title: 'Error loading discounts',
          description: formatLaravelError(e),
        });
      }
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from('discount_codes')
      .select('*')
      .eq('store_id', store.id)
      .order('created_at', { ascending: false });

    if (error) {
      toast({ variant: 'destructive', title: 'Error loading discounts', description: error.message });
    } else {
      setDiscounts((data || []).map(d => ({ ...d, discount_type: d.discount_type as 'percentage' | 'fixed' })));
    }
    setLoading(false);
  }

  function resetForm() {
    setForm({
      code: '',
      description: '',
      discount_type: 'percentage',
      discount_value: '',
      minimum_order: '',
      max_uses: '',
      starts_at: '',
      ends_at: '',
      is_active: true,
    });
    setEditingDiscount(null);
  }

  function openEdit(discount: DiscountCode) {
    setEditingDiscount(discount);
    setForm({
      code: discount.code,
      description: discount.description || '',
      discount_type: discount.discount_type,
      discount_value: discount.discount_value.toString(),
      minimum_order: discount.minimum_order?.toString() || '',
      max_uses: discount.max_uses?.toString() || '',
      starts_at: discount.starts_at ? discount.starts_at.split('T')[0] : '',
      ends_at: discount.ends_at ? discount.ends_at.split('T')[0] : '',
      is_active: discount.is_active,
    });
    setDialogOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!store || !form.code || !form.discount_value) return;

    setSaving(true);

    const data = {
      store_id: store.id,
      code: form.code.toUpperCase(),
      description: form.description || null,
      discount_type: form.discount_type,
      discount_value: parseFloat(form.discount_value),
      minimum_order: form.minimum_order ? parseFloat(form.minimum_order) : null,
      max_uses: form.max_uses ? parseInt(form.max_uses) : null,
      starts_at: form.starts_at ? new Date(form.starts_at).toISOString() : null,
      ends_at: form.ends_at ? new Date(form.ends_at).toISOString() : null,
      is_active: form.is_active,
    };

    if (isLaravelAuthEnabled()) {
      const apiBody: Record<string, unknown> = {
        code: data.code,
        description: data.description,
        discount_type: form.discount_type === 'percentage' ? 'percentage' : 'fixed',
        discount_value: data.discount_value,
        minimum_order: data.minimum_order,
        max_uses: data.max_uses,
        starts_at: data.starts_at,
        ends_at: data.ends_at,
        is_active: data.is_active,
      };
      try {
        if (editingDiscount) {
          await laravelUpdateDiscount(store.id, editingDiscount.id, apiBody);
        } else {
          await laravelCreateDiscount(store.id, apiBody);
        }
        toast({ title: editingDiscount ? 'Discount updated' : 'Discount created' });
        setDialogOpen(false);
        resetForm();
        fetchDiscounts();
      } catch (e) {
        toast({ variant: 'destructive', title: 'Error', description: formatLaravelError(e) });
      }
      setSaving(false);
      return;
    }

    let error;
    if (editingDiscount) {
      ({ error } = await supabase.from('discount_codes').update(data).eq('id', editingDiscount.id));
    } else {
      ({ error } = await supabase.from('discount_codes').insert(data));
    }

    if (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } else {
      toast({ title: editingDiscount ? 'Discount updated' : 'Discount created' });
      setDialogOpen(false);
      resetForm();
      fetchDiscounts();
    }
    setSaving(false);
  }

  async function toggleActive(id: string, current: boolean) {
    if (!store) return;
    if (isLaravelAuthEnabled()) {
      try {
        await laravelUpdateDiscount(store.id, id, { is_active: !current });
        setDiscounts(discounts.map((d) => (d.id === id ? { ...d, is_active: !current } : d)));
      } catch (e) {
        toast({ variant: 'destructive', title: 'Error', description: formatLaravelError(e) });
      }
      return;
    }
    const { error } = await supabase.from('discount_codes').update({ is_active: !current }).eq('id', id);
    if (!error) {
      setDiscounts(discounts.map(d => d.id === id ? { ...d, is_active: !current } : d));
    }
  }

  async function confirmDelete() {
    if (!deletingId || !store) return;
    if (isLaravelAuthEnabled()) {
      try {
        await laravelDeleteDiscount(store.id, deletingId);
        setDiscounts(discounts.filter((d) => d.id !== deletingId));
        toast({ title: 'Discount deleted' });
      } catch (e) {
        toast({ variant: 'destructive', title: 'Error', description: formatLaravelError(e) });
      }
      setDeleteDialogOpen(false);
      setDeletingId(null);
      return;
    }
    const { error } = await supabase.from('discount_codes').delete().eq('id', deletingId);
    if (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } else {
      setDiscounts(discounts.filter(d => d.id !== deletingId));
      toast({ title: 'Discount deleted' });
    }
    setDeleteDialogOpen(false);
    setDeletingId(null);
  }

  const filteredDiscounts = discounts.filter(d =>
    d.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (d.description?.toLowerCase() || '').includes(searchQuery.toLowerCase())
  );

  const activeCount = discounts.filter(d => d.is_active).length;
  const totalUsage = discounts.reduce((sum, d) => sum + d.used_count, 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Discount Codes</h2>
          <p className="text-muted-foreground">Create and manage promotional discount codes</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button><Plus className="mr-2 h-4 w-4" />Create Discount</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{editingDiscount ? 'Edit Discount Code' : 'Create Discount Code'}</DialogTitle>
              <DialogDescription>
                {editingDiscount ? 'Update the discount code details' : 'Add a new discount code for your customers'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="code">Code *</Label>
                  <Input
                    id="code"
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                    placeholder="SAVE20"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Type</Label>
                  <Select value={form.discount_type} onValueChange={(val: 'percentage' | 'fixed') => setForm({ ...form, discount_type: val })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="percentage">
                        <span className="flex items-center gap-2"><Percent className="h-3 w-3" />Percentage</span>
                      </SelectItem>
                      <SelectItem value="fixed">
                        <span className="flex items-center gap-2"><DollarSign className="h-3 w-3" />Fixed Amount</span>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Summer sale discount"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="discount_value">Value *</Label>
                <Input
                  id="discount_value"
                  type="number"
                  min="0"
                  step={form.discount_type === 'percentage' ? '1' : '0.01'}
                  value={form.discount_value}
                  onChange={(e) => setForm({ ...form, discount_value: e.target.value })}
                  placeholder={form.discount_type === 'percentage' ? '20' : '10.00'}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="minimum_order">Minimum Order</Label>
                  <Input
                    id="minimum_order"
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.minimum_order}
                    onChange={(e) => setForm({ ...form, minimum_order: e.target.value })}
                    placeholder="50.00"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="max_uses">Max Uses</Label>
                  <Input
                    id="max_uses"
                    type="number"
                    min="1"
                    value={form.max_uses}
                    onChange={(e) => setForm({ ...form, max_uses: e.target.value })}
                    placeholder="100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="flex items-center gap-1"><Calendar className="h-3 w-3" />Start Date</Label>
                  <Input
                    type="date"
                    value={form.starts_at}
                    onChange={(e) => setForm({ ...form, starts_at: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-1"><Calendar className="h-3 w-3" />End Date</Label>
                  <Input
                    type="date"
                    value={form.ends_at}
                    onChange={(e) => setForm({ ...form, ends_at: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="is_active">Active</Label>
                <Switch
                  id="is_active"
                  checked={form.is_active}
                  onCheckedChange={(checked) => setForm({ ...form, is_active: checked })}
                />
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => { setDialogOpen(false); resetForm(); }}>
                  Cancel
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {editingDiscount ? 'Update' : 'Create'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center">
              <Tag className="h-6 w-6 text-muted-foreground" />
            </div>
            <div>
              <p className="text-2xl font-bold">{discounts.length}</p>
              <p className="text-sm text-muted-foreground">Total Discounts</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center">
              <Percent className="h-6 w-6 text-muted-foreground" />
            </div>
            <div>
              <p className="text-2xl font-bold">{activeCount}</p>
              <p className="text-sm text-muted-foreground">Active Codes</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center">
              <DollarSign className="h-6 w-6 text-muted-foreground" />
            </div>
            <div>
              <p className="text-2xl font-bold">{totalUsage}</p>
              <p className="text-sm text-muted-foreground">Total Uses</p>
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
          placeholder="Search discounts..."
          className="pl-10"
        />
      </div>

      {discounts.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-border rounded-lg">
          <Tag className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">No discounts yet</h3>
          <p className="text-muted-foreground mb-4">Create discount codes to offer promotions</p>
        </div>
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Code</TableHead>
                <TableHead>Discount</TableHead>
                <TableHead>Usage</TableHead>
                <TableHead>Schedule</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-[100px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDiscounts.map((discount) => (
                <TableRow key={discount.id}>
                  <TableCell>
                    <div>
                      <span className="font-mono font-medium">{discount.code}</span>
                      {discount.description && (
                        <p className="text-xs text-muted-foreground">{discount.description}</p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {discount.discount_type === 'percentage' 
                        ? `${discount.discount_value}% off` 
                        : `$${discount.discount_value.toFixed(2)} off`}
                    </Badge>
                    {discount.minimum_order && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Min: ${discount.minimum_order}
                      </p>
                    )}
                  </TableCell>
                  <TableCell>
                    {discount.used_count}{discount.max_uses ? ` / ${discount.max_uses}` : ''}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {discount.starts_at || discount.ends_at ? (
                      <>
                        {discount.starts_at && format(new Date(discount.starts_at), 'MMM d')}
                        {discount.starts_at && discount.ends_at && ' - '}
                        {discount.ends_at && format(new Date(discount.ends_at), 'MMM d')}
                      </>
                    ) : 'Always'}
                  </TableCell>
                  <TableCell>
                    <Switch 
                      checked={discount.is_active} 
                      onCheckedChange={() => toggleActive(discount.id, discount.is_active)}
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => openEdit(discount)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => { setDeletingId(discount.id); setDeleteDialogOpen(true); }}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Discount Code?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The discount code will be permanently deleted.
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