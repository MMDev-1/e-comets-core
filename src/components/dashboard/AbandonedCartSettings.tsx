import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useStore } from '@/hooks/useStore';
import { 
  ShoppingCart, Mail, Clock, Send, Trash2, RefreshCw, 
  AlertCircle, CheckCircle, XCircle, Eye
} from 'lucide-react';
import { format } from 'date-fns';

interface AbandonedCart {
  id: string;
  customer_email: string;
  customer_name: string | null;
  cart_items: any[];
  cart_total: number;
  currency: string;
  created_at: string;
  reminder_count: number;
  reminder_sent_at: string | null;
  recovered_at: string | null;
  is_active: boolean;
}

export function AbandonedCartSettings() {
  const { store, refetchStore } = useStore();
  const [loading, setLoading] = useState(false);
  const [sendingEmails, setSendingEmails] = useState(false);
  const [abandonedCarts, setAbandonedCarts] = useState<AbandonedCart[]>([]);
  const [cartsLoading, setCartsLoading] = useState(true);
  
  // Settings state
  const [enabled, setEnabled] = useState(false);
  const [delayHours, setDelayHours] = useState(1);
  const [maxReminders, setMaxReminders] = useState(3);
  const [emailSubject, setEmailSubject] = useState("You left something behind!");
  const [emailContent, setEmailContent] = useState("Hi {{customer_name}}, you left items in your cart. Complete your purchase now!");

  useEffect(() => {
    if (store) {
      const storeData = store as any;
      setEnabled(storeData.abandoned_cart_enabled || false);
      setDelayHours(storeData.abandoned_cart_delay_hours || 1);
      setMaxReminders(storeData.abandoned_cart_max_reminders || 3);
      setEmailSubject(storeData.abandoned_cart_email_subject || "You left something behind!");
      setEmailContent(storeData.abandoned_cart_email_content || "Hi {{customer_name}}, you left items in your cart. Complete your purchase now!");
      fetchAbandonedCarts();
    }
  }, [store]);

  const fetchAbandonedCarts = async () => {
    if (!store?.id) return;
    setCartsLoading(true);
    try {
      const { data, error } = await supabase
        .from('abandoned_carts')
        .select('*')
        .eq('store_id', store.id)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      // Cast the data to match our interface
      setAbandonedCarts((data || []).map(cart => ({
        ...cart,
        cart_items: Array.isArray(cart.cart_items) ? cart.cart_items : [],
      })) as AbandonedCart[]);
    } catch (error) {
      console.error('Error fetching abandoned carts:', error);
    } finally {
      setCartsLoading(false);
    }
  };

  const saveSettings = async () => {
    if (!store?.id) return;
    setLoading(true);
    try {
      const { error } = await supabase
        .from('stores')
        .update({
          abandoned_cart_enabled: enabled,
          abandoned_cart_delay_hours: delayHours,
          abandoned_cart_max_reminders: maxReminders,
          abandoned_cart_email_subject: emailSubject,
          abandoned_cart_email_content: emailContent,
        })
        .eq('id', store.id);

      if (error) throw error;
      toast.success('Abandoned cart settings saved');
      refetchStore();
    } catch (error: any) {
      toast.error(error.message || 'Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  const sendRecoveryEmails = async () => {
    if (!store?.id) return;
    setSendingEmails(true);
    try {
      const { data, error } = await supabase.functions.invoke('send-abandoned-cart-email', {
        body: { store_id: store.id, process_all: true },
      });

      if (error) throw error;
      toast.success(`Processed ${data.processed} cart(s), skipped ${data.skipped}`);
      fetchAbandonedCarts();
    } catch (error: any) {
      toast.error(error.message || 'Failed to send emails');
    } finally {
      setSendingEmails(false);
    }
  };

  const sendSingleEmail = async (cartId: string) => {
    try {
      const { error } = await supabase.functions.invoke('send-abandoned-cart-email', {
        body: { cart_id: cartId },
      });

      if (error) throw error;
      toast.success('Recovery email sent');
      fetchAbandonedCarts();
    } catch (error: any) {
      toast.error(error.message || 'Failed to send email');
    }
  };

  const deleteCart = async (cartId: string) => {
    try {
      const { error } = await supabase
        .from('abandoned_carts')
        .delete()
        .eq('id', cartId);

      if (error) throw error;
      toast.success('Cart deleted');
      fetchAbandonedCarts();
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete cart');
    }
  };

  const getStatusBadge = (cart: AbandonedCart) => {
    if (cart.recovered_at) {
      return <Badge className="bg-success/15 text-success border-success/30">Recovered</Badge>;
    }
    if (!cart.is_active) {
      return <Badge variant="secondary">Inactive</Badge>;
    }
    if (cart.reminder_count >= maxReminders) {
      return <Badge variant="outline">Max reminders sent</Badge>;
    }
    if (cart.reminder_count > 0) {
      return <Badge className="bg-warning/15 text-warning border-warning/30">{cart.reminder_count} reminder(s) sent</Badge>;
    }
    return <Badge className="bg-primary/15 text-primary border-primary/30">Pending</Badge>;
  };

  const stats = {
    total: abandonedCarts.length,
    pending: abandonedCarts.filter(c => c.is_active && !c.recovered_at && c.reminder_count < maxReminders).length,
    recovered: abandonedCarts.filter(c => c.recovered_at).length,
    totalValue: abandonedCarts.filter(c => !c.recovered_at).reduce((sum, c) => sum + c.cart_total, 0),
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Abandoned Cart Recovery</h2>
          <p className="text-muted-foreground">Recover lost sales with automated email reminders</p>
        </div>
        <div className="flex items-center gap-2">
          <Switch checked={enabled} onCheckedChange={setEnabled} />
          <span className="text-sm font-medium">{enabled ? 'Enabled' : 'Disabled'}</span>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-primary/15 flex items-center justify-center">
                <ShoppingCart className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.total}</p>
                <p className="text-xs text-muted-foreground">Total Carts</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-warning/15 flex items-center justify-center">
                <AlertCircle className="h-5 w-5 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.pending}</p>
                <p className="text-xs text-muted-foreground">Pending</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-success/15 flex items-center justify-center">
                <CheckCircle className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.recovered}</p>
                <p className="text-xs text-muted-foreground">Recovered</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-destructive/15 flex items-center justify-center">
                <XCircle className="h-5 w-5 text-destructive" />
              </div>
              <div>
                <p className="text-2xl font-bold">${stats.totalValue.toFixed(0)}</p>
                <p className="text-xs text-muted-foreground">At Risk</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="settings" className="space-y-4">
        <TabsList>
          <TabsTrigger value="settings">Settings</TabsTrigger>
          <TabsTrigger value="carts">Abandoned Carts ({stats.total})</TabsTrigger>
        </TabsList>

        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Timing Settings
              </CardTitle>
              <CardDescription>Configure when recovery emails are sent</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Delay before first email (hours)</Label>
                  <Input
                    type="number"
                    min={1}
                    max={72}
                    value={delayHours}
                    onChange={(e) => setDelayHours(parseInt(e.target.value) || 1)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Wait this long after cart abandonment before sending reminder
                  </p>
                </div>
                <div className="space-y-2">
                  <Label>Maximum reminders per cart</Label>
                  <Input
                    type="number"
                    min={1}
                    max={5}
                    value={maxReminders}
                    onChange={(e) => setMaxReminders(parseInt(e.target.value) || 3)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Stop sending after this many reminders
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="h-5 w-5" />
                Email Template
              </CardTitle>
              <CardDescription>
                Customize your recovery email. Use {"{{customer_name}}"} and {"{{store_name}}"} as placeholders.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Email Subject</Label>
                <Input
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  placeholder="You left something behind!"
                />
              </div>
              <div className="space-y-2">
                <Label>Email Content</Label>
                <Textarea
                  value={emailContent}
                  onChange={(e) => setEmailContent(e.target.value)}
                  placeholder="Hi {{customer_name}}, you left items in your cart..."
                  rows={4}
                />
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button onClick={saveSettings} disabled={loading}>
              {loading ? 'Saving...' : 'Save Settings'}
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="carts" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Abandoned Carts</CardTitle>
                  <CardDescription>View and manage abandoned carts</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={fetchAbandonedCarts}>
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Refresh
                  </Button>
                  <Button 
                    size="sm" 
                    onClick={sendRecoveryEmails} 
                    disabled={sendingEmails || !enabled || stats.pending === 0}
                  >
                    <Send className="h-4 w-4 mr-2" />
                    {sendingEmails ? 'Sending...' : `Send All (${stats.pending})`}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {cartsLoading ? (
                <div className="text-center py-8 text-muted-foreground">Loading...</div>
              ) : abandonedCarts.length === 0 ? (
                <div className="text-center py-8">
                  <ShoppingCart className="h-12 w-12 mx-auto text-muted-foreground/40 mb-4" />
                  <p className="text-muted-foreground">No abandoned carts yet</p>
                  <p className="text-sm text-muted-foreground">Carts are tracked when customers add items but don't complete checkout</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Customer</TableHead>
                      <TableHead>Items</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {abandonedCarts.map((cart) => (
                      <TableRow key={cart.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{cart.customer_name || 'Guest'}</p>
                            <p className="text-sm text-muted-foreground">{cart.customer_email}</p>
                          </div>
                        </TableCell>
                        <TableCell>{cart.cart_items.length} items</TableCell>
                        <TableCell className="font-medium">
                          ${cart.cart_total.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {format(new Date(cart.created_at), 'MMM d, h:mm a')}
                        </TableCell>
                        <TableCell>{getStatusBadge(cart)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => sendSingleEmail(cart.id)}
                              disabled={!cart.is_active || !!cart.recovered_at || cart.reminder_count >= maxReminders}
                              title="Send reminder"
                            >
                              <Mail className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => deleteCart(cart.id)}
                              className="text-destructive hover:text-destructive"
                              title="Delete"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
