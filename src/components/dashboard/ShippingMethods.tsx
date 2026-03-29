import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useStore } from '@/hooks/useStore';
import { isLaravelAuthEnabled } from '@/lib/laravelApi';
import {
  formatLaravelError,
  laravelCreateShippingMethod,
  laravelDeleteShippingMethod,
  laravelListShippingMethods,
  laravelPatchStore,
  laravelUpdateShippingMethod,
} from '@/lib/merchantApi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { 
  Loader2, Plus, Pencil, Trash2, Truck, Package, Clock, DollarSign, Zap, 
  Search, GripVertical, MapPin, CheckCircle, ArrowRight, Info
} from 'lucide-react';

interface ShippingMethod {
  id: string;
  name: string;
  description: string | null;
  price: number;
  estimated_days_min: number | null;
  estimated_days_max: number | null;
  is_active: boolean;
  sort_order: number | null;
}

const SHIPPING_PRESETS = [
  { 
    name: 'Free Shipping', 
    description: 'Free delivery on all orders', 
    price: 0, 
    min: 3, 
    max: 7, 
    icon: Package,
    color: 'text-green-500',
    bg: 'bg-green-500/10'
  },
  { 
    name: 'Standard', 
    description: 'Regular delivery', 
    price: 5, 
    min: 5, 
    max: 7, 
    icon: Truck,
    color: 'text-blue-500',
    bg: 'bg-blue-500/10'
  },
  { 
    name: 'Express', 
    description: 'Fast delivery', 
    price: 15, 
    min: 2, 
    max: 3, 
    icon: Zap,
    color: 'text-orange-500',
    bg: 'bg-orange-500/10'
  },
  { 
    name: 'Same Day', 
    description: 'Delivered today', 
    price: 25, 
    min: 0, 
    max: 1, 
    icon: Clock,
    color: 'text-purple-500',
    bg: 'bg-purple-500/10'
  },
];

export function ShippingMethods() {
  const { store, refetchStore } = useStore();
  const { toast } = useToast();
  const [methods, setMethods] = useState<ShippingMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingMethod, setEditingMethod] = useState<ShippingMethod | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Free shipping threshold settings
  const storeSettings = (store?.settings || {}) as Record<string, unknown>;
  const [freeShippingEnabled, setFreeShippingEnabled] = useState(
    (storeSettings.freeShippingEnabled as boolean) ?? false
  );
  const [freeShippingThreshold, setFreeShippingThreshold] = useState(
    (storeSettings.freeShippingThreshold as number)?.toString() || '100'
  );
  const [defaultShippingCost, setDefaultShippingCost] = useState(
    (storeSettings.defaultShippingCost as number)?.toString() || '9.99'
  );
  const [savingSettings, setSavingSettings] = useState(false);

  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '0',
    estimated_days_min: '',
    estimated_days_max: '',
    is_active: true,
  });

  useEffect(() => {
    if (store) fetchMethods();
  }, [store]);

  useEffect(() => {
    if (store) {
      const settings = (store.settings || {}) as Record<string, unknown>;
      setFreeShippingEnabled((settings.freeShippingEnabled as boolean) ?? false);
      setFreeShippingThreshold((settings.freeShippingThreshold as number)?.toString() || '100');
      setDefaultShippingCost((settings.defaultShippingCost as number)?.toString() || '9.99');
    }
  }, [store]);

  async function fetchMethods() {
    if (!store) return;
    if (isLaravelAuthEnabled()) {
      try {
        const rows = await laravelListShippingMethods(store.id);
        setMethods(
          rows.map((m, idx) => ({
            id: m.id,
            name: m.name,
            description: (m.description as string | null) ?? null,
            price: typeof m.price === 'string' ? parseFloat(m.price) || 0 : Number(m.price),
            estimated_days_min: (m.estimated_days_min as number | null) ?? null,
            estimated_days_max: (m.estimated_days_max as number | null) ?? null,
            is_active: Boolean(m.is_active),
            sort_order: (m.sort_order as number | null) ?? idx,
          })),
        );
      } catch (e) {
        toast({
          variant: 'destructive',
          title: 'Error loading shipping methods',
          description: formatLaravelError(e),
        });
      }
      setLoading(false);
      return;
    }
    const { data, error } = await supabase
      .from('shipping_methods')
      .select('*')
      .eq('store_id', store.id)
      .order('sort_order');

    if (error) {
      toast({ variant: 'destructive', title: 'Error loading shipping methods' });
    } else {
      setMethods(data || []);
    }
    setLoading(false);
  }

  function openDialog(method?: ShippingMethod) {
    if (method) {
      setEditingMethod(method);
      setForm({
        name: method.name,
        description: method.description || '',
        price: method.price.toString(),
        estimated_days_min: method.estimated_days_min?.toString() || '',
        estimated_days_max: method.estimated_days_max?.toString() || '',
        is_active: method.is_active,
      });
    } else {
      setEditingMethod(null);
      setForm({ name: '', description: '', price: '0', estimated_days_min: '', estimated_days_max: '', is_active: true });
    }
    setDialogOpen(true);
  }

  function openPresetDialog(preset: typeof SHIPPING_PRESETS[0]) {
    setEditingMethod(null);
    setForm({
      name: preset.name,
      description: preset.description,
      price: preset.price.toString(),
      estimated_days_min: preset.min.toString(),
      estimated_days_max: preset.max.toString(),
      is_active: true,
    });
    setDialogOpen(true);
  }

  async function handleSave() {
    if (!store || !form.name.trim()) {
      toast({ variant: 'destructive', title: 'Name is required' });
      return;
    }

    setSaving(true);
    const payload = {
      store_id: store.id,
      name: form.name.trim(),
      description: form.description.trim() || null,
      price: parseFloat(form.price) || 0,
      estimated_days_min: form.estimated_days_min ? parseInt(form.estimated_days_min) : null,
      estimated_days_max: form.estimated_days_max ? parseInt(form.estimated_days_max) : null,
      is_active: form.is_active,
    };

    if (isLaravelAuthEnabled()) {
      const apiBody: Record<string, unknown> = {
        name: payload.name,
        description: payload.description,
        price: payload.price,
        estimated_days_min: payload.estimated_days_min,
        estimated_days_max: payload.estimated_days_max,
        is_active: payload.is_active,
      };
      try {
        if (editingMethod) {
          await laravelUpdateShippingMethod(store.id, editingMethod.id, apiBody);
          toast({ title: 'Shipping method updated' });
        } else {
          apiBody.sort_order = methods.length;
          await laravelCreateShippingMethod(store.id, apiBody);
          toast({ title: 'Shipping method created' });
        }
      } catch (e) {
        toast({
          variant: 'destructive',
          title: editingMethod ? 'Error updating method' : 'Error creating method',
          description: formatLaravelError(e),
        });
      }
      setSaving(false);
      setDialogOpen(false);
      fetchMethods();
      return;
    }

    if (editingMethod) {
      const { error } = await supabase.from('shipping_methods').update(payload).eq('id', editingMethod.id);
      if (error) toast({ variant: 'destructive', title: 'Error updating method' });
      else toast({ title: 'Shipping method updated' });
    } else {
      const { error } = await supabase.from('shipping_methods').insert(payload);
      if (error) toast({ variant: 'destructive', title: 'Error creating method' });
      else toast({ title: 'Shipping method created' });
    }

    setSaving(false);
    setDialogOpen(false);
    fetchMethods();
  }

  async function handleDelete() {
    if (!deleteId || !store) return;
    if (isLaravelAuthEnabled()) {
      try {
        await laravelDeleteShippingMethod(store.id, deleteId);
        toast({ title: 'Shipping method deleted' });
        fetchMethods();
      } catch (e) {
        toast({
          variant: 'destructive',
          title: 'Error deleting method',
          description: formatLaravelError(e),
        });
      }
      setDeleteId(null);
      return;
    }
    const { error } = await supabase.from('shipping_methods').delete().eq('id', deleteId);
    if (error) toast({ variant: 'destructive', title: 'Error deleting method' });
    else {
      toast({ title: 'Shipping method deleted' });
      fetchMethods();
    }
    setDeleteId(null);
  }

  async function toggleActive(method: ShippingMethod) {
    if (!store) return;
    if (isLaravelAuthEnabled()) {
      try {
        await laravelUpdateShippingMethod(store.id, method.id, { is_active: !method.is_active });
        fetchMethods();
      } catch (e) {
        toast({ variant: 'destructive', title: 'Error updating method', description: formatLaravelError(e) });
      }
      return;
    }
    const { error } = await supabase
      .from('shipping_methods')
      .update({ is_active: !method.is_active })
      .eq('id', method.id);
    if (error) toast({ variant: 'destructive', title: 'Error updating method' });
    else fetchMethods();
  }

  async function saveFreeShippingSettings() {
    if (!store) return;
    setSavingSettings(true);

    const updatedSettings = {
      ...storeSettings,
      freeShippingEnabled,
      freeShippingThreshold: parseFloat(freeShippingThreshold) || 100,
      defaultShippingCost: parseFloat(defaultShippingCost) || 9.99,
    };

    if (isLaravelAuthEnabled()) {
      try {
        await laravelPatchStore(store.id, { settings: updatedSettings });
        toast({ title: 'Free shipping settings saved!' });
        refetchStore();
      } catch (e) {
        toast({
          variant: 'destructive',
          title: 'Error saving settings',
          description: formatLaravelError(e),
        });
      }
      setSavingSettings(false);
      return;
    }

    const { error } = await supabase
      .from('stores')
      .update({ settings: updatedSettings })
      .eq('id', store.id);

    if (error) {
      toast({ variant: 'destructive', title: 'Error saving settings' });
    } else {
      toast({ title: 'Free shipping settings saved!' });
      refetchStore();
    }
    setSavingSettings(false);
  }

  const filteredMethods = methods.filter(m => 
    m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activeCount = methods.filter(m => m.is_active).length;
  const freeCount = methods.filter(m => m.price === 0).length;
  const avgPrice = methods.length > 0 
    ? (methods.reduce((sum, m) => sum + m.price, 0) / methods.length).toFixed(2)
    : '0.00';

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Free Shipping Threshold Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Truck className="h-5 w-5 text-primary" />
            Free Shipping Promotion
          </CardTitle>
          <CardDescription>
            Encourage larger orders by offering free shipping above a threshold
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-base">Enable Free Shipping</Label>
              <p className="text-sm text-muted-foreground">Show progress bar in cart when enabled</p>
            </div>
            <Switch checked={freeShippingEnabled} onCheckedChange={setFreeShippingEnabled} />
          </div>
          {freeShippingEnabled && (
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="space-y-2">
                <Label>Free Shipping Threshold ($)</Label>
                <Input
                  type="number"
                  min="0"
                  value={freeShippingThreshold}
                  onChange={(e) => setFreeShippingThreshold(e.target.value)}
                  placeholder="100"
                />
                <p className="text-xs text-muted-foreground">Orders above this get free shipping</p>
              </div>
              <div className="space-y-2">
                <Label>Default Shipping Cost ($)</Label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={defaultShippingCost}
                  onChange={(e) => setDefaultShippingCost(e.target.value)}
                  placeholder="9.99"
                />
                <p className="text-xs text-muted-foreground">Cost when below threshold</p>
              </div>
            </div>
          )}
          <Button onClick={saveFreeShippingSettings} disabled={savingSettings} className="mt-2">
            {savingSettings ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            Save Settings
          </Button>
        </CardContent>
      </Card>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Shipping Methods</h2>
          <p className="text-muted-foreground">Configure delivery options for your customers</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => openDialog()}>
              <Plus className="h-4 w-4 mr-2" />
              Add Method
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>{editingMethod ? 'Edit' : 'Add'} Shipping Method</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Name <span className="text-destructive">*</span></Label>
                <Input 
                  value={form.name} 
                  onChange={(e) => setForm({ ...form, name: e.target.value })} 
                  placeholder="Standard Shipping"
                  className="h-11"
                />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea 
                  value={form.description} 
                  onChange={(e) => setForm({ ...form, description: e.target.value })} 
                  placeholder="Delivery in 5-7 business days" 
                  rows={2}
                  className="resize-none"
                />
              </div>
              <div className="space-y-2">
                <Label>Price ($)</Label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    type="number" 
                    step="0.01" 
                    min="0"
                    value={form.price} 
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="pl-9 h-11"
                  />
                </div>
                <p className="text-xs text-muted-foreground">Enter 0 for free shipping</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Min Days</Label>
                  <Input 
                    type="number" 
                    min="0"
                    value={form.estimated_days_min} 
                    onChange={(e) => setForm({ ...form, estimated_days_min: e.target.value })} 
                    placeholder="1"
                    className="h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Max Days</Label>
                  <Input 
                    type="number"
                    min="0" 
                    value={form.estimated_days_max} 
                    onChange={(e) => setForm({ ...form, estimated_days_max: e.target.value })} 
                    placeholder="5"
                    className="h-11"
                  />
                </div>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <Label>Active Status</Label>
                  <p className="text-xs text-muted-foreground">Show this option at checkout</p>
                </div>
                <Switch 
                  checked={form.is_active} 
                  onCheckedChange={(checked) => setForm({ ...form, is_active: checked })} 
                />
              </div>
              <Button onClick={handleSave} disabled={saving} className="w-full h-11">
                {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                {editingMethod ? 'Save Changes' : 'Create Method'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-muted/30 border-0">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center">
                <Truck className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <p className="text-3xl font-bold">{methods.length}</p>
                <p className="text-sm text-muted-foreground">Total Methods</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-muted/30 border-0">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center">
                <CheckCircle className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <p className="text-3xl font-bold">{activeCount}</p>
                <p className="text-sm text-muted-foreground">Active</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-muted/30 border-0">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center">
                <Package className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <p className="text-3xl font-bold">{freeCount}</p>
                <p className="text-sm text-muted-foreground">Free Options</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-muted/30 border-0">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center">
                <DollarSign className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <p className="text-3xl font-bold">${avgPrice}</p>
                <p className="text-sm text-muted-foreground">Avg. Price</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Start Presets */}
      {methods.length === 0 && (
        <Card className="border-dashed">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-primary" />
              Quick Start
            </CardTitle>
            <CardDescription>Add common shipping methods with one click</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {SHIPPING_PRESETS.map((preset, index) => (
                <button 
                  key={index}
                  className="group p-4 rounded-xl border-2 border-dashed hover:border-primary/50 hover:bg-primary/5 transition-all text-left"
                  onClick={() => openPresetDialog(preset)}
                >
                  <div className={`h-12 w-12 rounded-xl ${preset.bg} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                    <preset.icon className={`h-6 w-6 ${preset.color}`} />
                  </div>
                  <p className="font-semibold">{preset.name}</p>
                  <p className="text-sm text-muted-foreground mt-1">{preset.description}</p>
                  <div className="flex items-center gap-2 mt-3 text-sm">
                    <Badge variant={preset.price === 0 ? 'secondary' : 'outline'} className="font-mono">
                      {preset.price === 0 ? 'FREE' : `$${preset.price}`}
                    </Badge>
                    <span className="text-muted-foreground">{preset.min}-{preset.max} days</span>
                  </div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Methods List */}
      {methods.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <CardTitle className="text-lg">Configured Methods</CardTitle>
                <CardDescription>Customers will see these at checkout</CardDescription>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search methods..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {filteredMethods.length === 0 ? (
              <div className="text-center py-8">
                <Search className="h-8 w-8 mx-auto text-muted-foreground/50 mb-2" />
                <p className="text-muted-foreground">No methods match your search</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredMethods.map((method) => (
                  <div 
                    key={method.id} 
                    className={`group flex items-center gap-4 p-4 rounded-xl border transition-all ${
                      method.is_active ? 'bg-background hover:border-primary/30' : 'bg-muted/30 opacity-60'
                    }`}
                  >
                    <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center shrink-0">
                      {method.price === 0 ? (
                        <Package className="h-6 w-6 text-green-500" />
                      ) : (
                        <Truck className="h-6 w-6 text-muted-foreground" />
                      )}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold truncate">{method.name}</p>
                        {!method.is_active && (
                          <Badge variant="secondary" className="text-xs">Disabled</Badge>
                        )}
                      </div>
                      {method.description && (
                        <p className="text-sm text-muted-foreground truncate">{method.description}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-6 shrink-0">
                      <div className="text-right hidden sm:block">
                        <Badge variant={method.price === 0 ? 'default' : 'outline'} className="font-mono">
                          {method.price === 0 ? 'FREE' : `$${method.price.toFixed(2)}`}
                        </Badge>
                        {method.estimated_days_min !== null && method.estimated_days_max !== null && (
                          <p className="text-xs text-muted-foreground mt-1 flex items-center justify-end gap-1">
                            <Clock className="h-3 w-3" />
                            {method.estimated_days_min}-{method.estimated_days_max} days
                          </p>
                        )}
                      </div>

                      <Switch 
                        checked={method.is_active} 
                        onCheckedChange={() => toggleActive(method)} 
                      />

                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button variant="ghost" size="icon" onClick={() => openDialog(method)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => setDeleteId(method.id)}
                          className="text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Info Card */}
      {methods.length > 0 && (
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="py-4">
            <div className="flex items-start gap-3">
              <Info className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-primary">Checkout Integration</p>
                <p className="text-muted-foreground mt-1">
                  Active shipping methods are automatically displayed during checkout. Customers will see prices and estimated delivery times.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete shipping method?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove this shipping option. Customers won't be able to select it at checkout.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}