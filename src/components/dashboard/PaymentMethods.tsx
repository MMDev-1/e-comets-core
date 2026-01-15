import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useStore } from '@/hooks/useStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { 
  Loader2, Plus, Pencil, Trash2, CreditCard, Banknote, ArrowRightLeft, Building2, 
  Receipt, Upload, Search, CheckCircle, Shield, Info, AlertTriangle
} from 'lucide-react';

interface PaymentMethod {
  id: string;
  type: string;
  name: string;
  instructions: string | null;
  is_active: boolean;
  sort_order: number | null;
}

const typeConfig: Record<string, { 
  label: string; 
  icon: React.ComponentType<{ className?: string }>; 
  description: string; 
  requiresUpload: boolean;
  color: string;
  bg: string;
}> = {
  cod: { 
    label: 'Cash on Delivery', 
    icon: Banknote,
    description: 'Pay when receiving the order',
    requiresUpload: false,
    color: 'text-green-500',
    bg: 'bg-green-500/10'
  },
  whish_transfer: { 
    label: 'Whish to Whish', 
    icon: ArrowRightLeft,
    description: 'Transfer via Whish app',
    requiresUpload: true,
    color: 'text-purple-500',
    bg: 'bg-purple-500/10'
  },
  omt_transfer: { 
    label: 'OMT Transfer', 
    icon: Building2,
    description: 'Bank transfer via OMT',
    requiresUpload: true,
    color: 'text-orange-500',
    bg: 'bg-orange-500/10'
  },
  bank_transfer: { 
    label: 'Bank Transfer', 
    icon: CreditCard,
    description: 'Direct bank transfer',
    requiresUpload: false,
    color: 'text-blue-500',
    bg: 'bg-blue-500/10'
  },
};

export function PaymentMethods() {
  const { store } = useStore();
  const { toast } = useToast();
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingMethod, setEditingMethod] = useState<PaymentMethod | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [form, setForm] = useState({
    type: 'cod',
    name: '',
    instructions: '',
    is_active: true,
  });

  useEffect(() => {
    if (store) fetchMethods();
  }, [store]);

  async function fetchMethods() {
    if (!store) return;
    const { data, error } = await supabase
      .from('payment_methods')
      .select('*')
      .eq('store_id', store.id)
      .order('sort_order');

    if (error) {
      toast({ variant: 'destructive', title: 'Error loading payment methods' });
    } else {
      setMethods(data || []);
    }
    setLoading(false);
  }

  function openDialog(method?: PaymentMethod) {
    if (method) {
      setEditingMethod(method);
      setForm({
        type: method.type,
        name: method.name,
        instructions: method.instructions || '',
        is_active: method.is_active,
      });
    } else {
      setEditingMethod(null);
      setForm({ type: 'cod', name: 'Cash on Delivery', instructions: getDefaultInstructions('cod'), is_active: true });
    }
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
      type: form.type,
      name: form.name.trim(),
      instructions: form.instructions.trim() || null,
      is_active: form.is_active,
    };

    if (editingMethod) {
      const { error } = await supabase.from('payment_methods').update(payload).eq('id', editingMethod.id);
      if (error) toast({ variant: 'destructive', title: 'Error updating method' });
      else toast({ title: 'Payment method updated' });
    } else {
      const { error } = await supabase.from('payment_methods').insert(payload);
      if (error) toast({ variant: 'destructive', title: 'Error creating method' });
      else toast({ title: 'Payment method created' });
    }

    setSaving(false);
    setDialogOpen(false);
    fetchMethods();
  }

  async function handleDelete() {
    if (!deleteId) return;
    const { error } = await supabase.from('payment_methods').delete().eq('id', deleteId);
    if (error) toast({ variant: 'destructive', title: 'Error deleting method' });
    else {
      toast({ title: 'Payment method deleted' });
      fetchMethods();
    }
    setDeleteId(null);
  }

  async function toggleActive(method: PaymentMethod) {
    const { error } = await supabase.from('payment_methods').update({ is_active: !method.is_active }).eq('id', method.id);
    if (error) toast({ variant: 'destructive', title: 'Error updating method' });
    else fetchMethods();
  }

  const getDefaultInstructions = (type: string) => {
    switch (type) {
      case 'whish_transfer':
        return `1. Open your Whish app
2. Send the total amount to: [YOUR WHISH NUMBER]
3. Take a screenshot of the transfer confirmation
4. Upload the screenshot as your payment proof
5. Your order will be confirmed once we verify the payment`;
      case 'omt_transfer':
        return `1. Visit any OMT branch
2. Transfer the total amount to account: [YOUR OMT ACCOUNT]
3. Keep the receipt/invoice
4. Upload a photo of your receipt
5. Your order will ship once payment is verified`;
      case 'bank_transfer':
        return `Bank Name: [YOUR BANK]
Account Name: [YOUR NAME]
Account Number: [YOUR ACCOUNT]
IBAN: [YOUR IBAN]

Please use your order number as the transfer reference.`;
      default:
        return 'Pay cash when your order arrives.';
    }
  };

  const handleTypeChange = (type: string) => {
    setForm({ 
      ...form, 
      type, 
      name: typeConfig[type]?.label || '',
      instructions: getDefaultInstructions(type)
    });
  };

  const filteredMethods = methods.filter(m => 
    m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    typeConfig[m.type]?.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activeCount = methods.filter(m => m.is_active).length;
  const invoiceCount = methods.filter(m => typeConfig[m.type]?.requiresUpload).length;
  const hasCOD = methods.some(m => m.type === 'cod' && m.is_active);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Payment Methods</h2>
          <p className="text-muted-foreground">Configure how customers pay for orders</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => openDialog()}>
              <Plus className="h-4 w-4 mr-2" />
              Add Method
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{editingMethod ? 'Edit' : 'Add'} Payment Method</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Payment Type <span className="text-destructive">*</span></Label>
                <Select value={form.type} onValueChange={handleTypeChange}>
                  <SelectTrigger className="h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(typeConfig).map(([key, config]) => {
                      const Icon = config.icon;
                      return (
                        <SelectItem key={key} value={key}>
                          <div className="flex items-center gap-3">
                            <div className={`h-8 w-8 rounded-lg ${config.bg} flex items-center justify-center`}>
                              <Icon className={`h-4 w-4 ${config.color}`} />
                            </div>
                            <div>
                              <p className="font-medium">{config.label}</p>
                              <p className="text-xs text-muted-foreground">{config.description}</p>
                            </div>
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              {typeConfig[form.type]?.requiresUpload && (
                <div className="flex items-start gap-3 p-3 bg-primary/5 border border-primary/20 rounded-lg">
                  <Receipt className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-medium text-primary">Invoice Upload Required</p>
                    <p className="text-muted-foreground mt-0.5">
                      Customers will upload payment receipts for verification
                    </p>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label>Display Name <span className="text-destructive">*</span></Label>
                <Input 
                  value={form.name} 
                  onChange={(e) => setForm({ ...form, name: e.target.value })} 
                  placeholder="e.g., Pay via Whish"
                  className="h-11"
                />
              </div>
              
              <div className="space-y-2">
                <Label>Customer Instructions</Label>
                <Textarea 
                  value={form.instructions} 
                  onChange={(e) => setForm({ ...form, instructions: e.target.value })} 
                  placeholder="Step-by-step payment instructions..."
                  rows={6}
                  className="font-mono text-sm resize-none"
                />
                <p className="text-xs text-muted-foreground">
                  Shown to customers at checkout
                </p>
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div>
                  <Label>Active Status</Label>
                  <p className="text-xs text-muted-foreground">Show at checkout</p>
                </div>
                <Switch checked={form.is_active} onCheckedChange={(checked) => setForm({ ...form, is_active: checked })} />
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
                <CreditCard className="h-6 w-6 text-muted-foreground" />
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
                <Upload className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <p className="text-3xl font-bold">{invoiceCount}</p>
                <p className="text-sm text-muted-foreground">With Upload</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-muted/30 border-0">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center">
                <Banknote className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <p className="text-3xl font-bold">{hasCOD ? 'Yes' : 'No'}</p>
                <p className="text-sm text-muted-foreground">COD Enabled</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Start */}
      {methods.length === 0 && (
        <Card className="border-dashed">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              Get Started
            </CardTitle>
            <CardDescription>Add your first payment method to accept orders</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {Object.entries(typeConfig).map(([key, config]) => {
                const Icon = config.icon;
                return (
                  <button 
                    key={key}
                    className="group p-4 rounded-xl border-2 border-dashed hover:border-primary/50 hover:bg-primary/5 transition-all text-left"
                    onClick={() => {
                      setForm({
                        type: key,
                        name: config.label,
                        instructions: getDefaultInstructions(key),
                        is_active: true,
                      });
                      setDialogOpen(true);
                    }}
                  >
                    <div className={`h-12 w-12 rounded-xl ${config.bg} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                      <Icon className={`h-6 w-6 ${config.color}`} />
                    </div>
                    <p className="font-semibold">{config.label}</p>
                    <p className="text-sm text-muted-foreground mt-1">{config.description}</p>
                    {config.requiresUpload && (
                      <Badge variant="secondary" className="mt-3 gap-1">
                        <Upload className="h-3 w-3" />
                        Receipt Upload
                      </Badge>
                    )}
                  </button>
                );
              })}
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
                <CardDescription>These options appear at checkout</CardDescription>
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
                {filteredMethods.map((method) => {
                  const config = typeConfig[method.type];
                  const Icon = config?.icon || CreditCard;
                  return (
                    <div 
                      key={method.id} 
                      className={`group flex items-center gap-4 p-4 rounded-xl border transition-all ${
                        method.is_active ? 'bg-background hover:border-primary/30' : 'bg-muted/30 opacity-60'
                      }`}
                    >
                      <div className={`h-12 w-12 rounded-xl ${config?.bg || 'bg-muted'} flex items-center justify-center shrink-0`}>
                        <Icon className={`h-6 w-6 ${config?.color || 'text-muted-foreground'}`} />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold truncate">{method.name}</p>
                          {!method.is_active && (
                            <Badge variant="secondary" className="text-xs">Disabled</Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">{config?.label || method.type}</p>
                      </div>

                      <div className="flex items-center gap-4 shrink-0">
                        <div className="hidden sm:flex items-center gap-2">
                          {config?.requiresUpload && (
                            <Badge variant="outline" className="gap-1">
                              <Upload className="h-3 w-3" />
                              Receipt
                            </Badge>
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
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Warning if no active methods */}
      {methods.length > 0 && activeCount === 0 && (
        <Card className="bg-destructive/5 border-destructive/20">
          <CardContent className="py-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-destructive">No Active Payment Methods</p>
                <p className="text-muted-foreground mt-1">
                  Customers won't be able to complete checkout. Enable at least one payment method.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Info Card */}
      {methods.length > 0 && activeCount > 0 && (
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="py-4">
            <div className="flex items-start gap-3">
              <Info className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-primary">Checkout Integration</p>
                <p className="text-muted-foreground mt-1">
                  Active payment methods are displayed at checkout. Methods requiring receipt uploads will show an upload field.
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
            <AlertDialogTitle>Delete payment method?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove this payment option. Customers won't be able to use it at checkout.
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