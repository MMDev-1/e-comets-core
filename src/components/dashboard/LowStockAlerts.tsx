import { useState, useEffect } from 'react';
import { useStore } from '@/hooks/useStore';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { AlertTriangle, Package, Bell, Send, RefreshCw, Settings, Mail } from 'lucide-react';

interface LowStockProduct {
  id: string;
  name: string;
  sku: string | null;
  quantity: number;
  images: string[];
}

interface AlertSettings {
  enabled: boolean;
  threshold: number;
  autoNotify: boolean;
}

export function LowStockAlerts() {
  const { store, setStore } = useStore();
  const { toast } = useToast();
  const [lowStockProducts, setLowStockProducts] = useState<LowStockProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [settings, setSettings] = useState<AlertSettings>({
    enabled: true,
    threshold: 5,
    autoNotify: false,
  });

  useEffect(() => {
    if (store) {
      fetchLowStockProducts();
      loadSettings();
    }
  }, [store]);

  const loadSettings = () => {
    if (store?.settings) {
      const storeSettings = store.settings as { lowStockAlerts?: AlertSettings };
      if (storeSettings.lowStockAlerts) {
        setSettings({
          enabled: storeSettings.lowStockAlerts.enabled ?? true,
          threshold: storeSettings.lowStockAlerts.threshold ?? 5,
          autoNotify: storeSettings.lowStockAlerts.autoNotify ?? false,
        });
      }
    }
  };

  async function fetchLowStockProducts() {
    if (!store) return;
    setLoading(true);

    const { data, error } = await supabase
      .from('products')
      .select('id, name, sku, quantity, images')
      .eq('store_id', store.id)
      .eq('is_active', true)
      .eq('track_quantity', true)
      .lte('quantity', settings.threshold)
      .order('quantity', { ascending: true });

    if (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } else {
      setLowStockProducts((data || []).map(p => ({ ...p, images: (p.images as string[]) || [] })));
    }
    setLoading(false);
  }

  const handleSaveSettings = async () => {
    if (!store) return;

    const currentSettings = (store.settings || {}) as Record<string, unknown>;
    const updatedSettings = {
      ...currentSettings,
      lowStockAlerts: {
        enabled: settings.enabled,
        threshold: settings.threshold,
        autoNotify: settings.autoNotify,
      },
    };

    const { error } = await supabase
      .from('stores')
      .update({ settings: updatedSettings })
      .eq('id', store.id);

    if (error) {
      toast({ variant: 'destructive', title: 'Error saving settings', description: error.message });
    } else {
      toast({ title: 'Alert settings saved' });
      setStore({ ...store, settings: updatedSettings });
      fetchLowStockProducts();
    }
  };

  const handleSendAlerts = async () => {
    if (!store) return;
    setSending(true);

    try {
      const { data, error } = await supabase.functions.invoke('check-low-stock', {
        body: { store_id: store.id, threshold: settings.threshold }
      });

      if (error) throw error;

      if (data.emailResults?.some((r: { success: boolean }) => r.success)) {
        toast({ title: 'Low stock alert sent', description: 'Email notification sent successfully' });
      } else if (data.products?.length === 0) {
        toast({ title: 'No alerts needed', description: 'All products are well stocked!' });
      } else {
        toast({ title: 'Alert check complete', description: `Found ${data.products?.length || 0} low stock products` });
      }
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    }
    setSending(false);
  };

  const outOfStockCount = lowStockProducts.filter(p => p.quantity === 0).length;
  const lowStockCount = lowStockProducts.filter(p => p.quantity > 0).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <AlertTriangle className="h-6 w-6 text-amber-500" />
            Low Stock Alerts
          </h2>
          <p className="text-muted-foreground">Monitor inventory levels and get notified when stock runs low</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={fetchLowStockProducts} disabled={loading}>
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button onClick={handleSendAlerts} disabled={sending || lowStockProducts.length === 0}>
            <Send className="mr-2 h-4 w-4" />
            {sending ? 'Sending...' : 'Send Alert Email'}
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className={outOfStockCount > 0 ? 'border-red-500/50 bg-red-500/5' : ''}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Out of Stock</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600">{outOfStockCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Products with 0 inventory</p>
          </CardContent>
        </Card>

        <Card className={lowStockCount > 0 ? 'border-amber-500/50 bg-amber-500/5' : ''}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Low Stock</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-amber-600">{lowStockCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Below threshold ({settings.threshold})</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Alert Threshold</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{settings.threshold}</div>
            <p className="text-xs text-muted-foreground mt-1">Units or less triggers alert</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Low Stock Products */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-4 w-4" />
                Products Needing Attention
              </CardTitle>
              <CardDescription>
                {lowStockProducts.length === 0 
                  ? 'All products are well stocked!' 
                  : `${lowStockProducts.length} products need restocking`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {lowStockProducts.length === 0 ? (
                <div className="text-center py-8">
                  <Package className="h-12 w-12 text-green-500 mx-auto mb-3" />
                  <p className="text-muted-foreground">Great! All products have sufficient stock.</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product</TableHead>
                      <TableHead>SKU</TableHead>
                      <TableHead className="text-right">Stock Level</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {lowStockProducts.map((product) => (
                      <TableRow key={product.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            {product.images[0] ? (
                              <img src={product.images[0]} alt="" className="h-10 w-10 rounded object-cover" />
                            ) : (
                              <div className="h-10 w-10 rounded bg-muted flex items-center justify-center">
                                <Package className="h-4 w-4 text-muted-foreground" />
                              </div>
                            )}
                            <span className="font-medium">{product.name}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {product.sku || '-'}
                        </TableCell>
                        <TableCell className="text-right">
                          <Badge variant={product.quantity === 0 ? 'destructive' : 'outline'} 
                                 className={product.quantity === 0 ? '' : 'border-amber-500 text-amber-600'}>
                            {product.quantity === 0 ? 'Out of Stock' : `${product.quantity} left`}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Alert Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Enable Alerts</Label>
                <p className="text-xs text-muted-foreground">Show low stock warnings</p>
              </div>
              <Switch
                checked={settings.enabled}
                onCheckedChange={(enabled) => setSettings(s => ({ ...s, enabled }))}
              />
            </div>

            <div className="space-y-2">
              <Label>Stock Threshold</Label>
              <Input
                type="number"
                min="1"
                max="100"
                value={settings.threshold}
                onChange={(e) => setSettings(s => ({ ...s, threshold: parseInt(e.target.value) || 5 }))}
              />
              <p className="text-xs text-muted-foreground">
                Products at or below this quantity trigger alerts
              </p>
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="flex items-center gap-2">
                  <Mail className="h-3 w-3" />
                  Auto Email Alerts
                </Label>
                <p className="text-xs text-muted-foreground">
                  Daily email notifications
                </p>
              </div>
              <Switch
                checked={settings.autoNotify}
                onCheckedChange={(autoNotify) => setSettings(s => ({ ...s, autoNotify }))}
              />
            </div>

            <Button className="w-full" onClick={handleSaveSettings}>
              Save Settings
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
