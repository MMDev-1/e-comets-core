// Admin Subscriptions Management - View and manage all merchant subscriptions
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { PlanBadge, SubscriptionStatusBadge, InvoiceStatusBadge } from './PlanCard';
import { PLANS, PlanId } from '@/lib/planConfig';
import { 
  Loader2, CheckCircle2, XCircle, Search, Store, CreditCard, 
  AlertTriangle, Bell, Eye, MoreHorizontal, DollarSign, FileText,
  Clock, Users, TrendingUp, Ban
} from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { format, addMonths } from 'date-fns';

interface SubscriptionInvoice {
  id: string;
  store_id: string;
  invoice_number: string;
  amount: number;
  currency: string;
  status: string;
  payment_method: string | null;
  payment_reference: string | null;
  period_start: string;
  period_end: string;
  due_date: string;
  paid_at: string | null;
  notes: string | null;
  created_at: string;
  store_name?: string;
  store_slug?: string;
  owner_id?: string;
}

interface StoreSubscription {
  id: string;
  name: string;
  slug: string;
  owner_id: string;
  subscription_status: string;
  subscription_plan: string;
  trial_ends_at: string | null;
  owner_email?: string;
  owner_name?: string;
  pendingInvoice?: SubscriptionInvoice;
}

const SUBSCRIPTION_PLANS: PlanId[] = ['starter', 'grow', 'business', 'enterprise'];
const SUBSCRIPTION_STATUSES = ['trial', 'active', 'past_due', 'canceled', 'paused'];

export function AdminSubscriptions() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [invoices, setInvoices] = useState<SubscriptionInvoice[]>([]);
  const [stores, setStores] = useState<StoreSubscription[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  
  // Review payment dialog
  const [reviewingInvoice, setReviewingInvoice] = useState<SubscriptionInvoice | null>(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [processing, setProcessing] = useState(false);
  
  // Edit store dialog
  const [editingStore, setEditingStore] = useState<StoreSubscription | null>(null);
  const [editPlan, setEditPlan] = useState<PlanId>('starter');
  const [editStatus, setEditStatus] = useState('trial');

  useEffect(() => {
    if (user) checkAdminAndFetch();
  }, [user]);

  async function checkAdminAndFetch() {
    if (!user) return;

    const { data: roleData } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .eq('role', 'admin')
      .maybeSingle();

    if (!roleData) {
      setIsAdmin(false);
      setLoading(false);
      return;
    }

    setIsAdmin(true);
    await fetchData();
  }

  async function fetchData() {
    // Fetch stores
    const { data: storesData } = await supabase
      .from('stores')
      .select('id, name, slug, owner_id, subscription_status, subscription_plan, trial_ends_at')
      .order('created_at', { ascending: false });

    // Fetch invoices
    const { data: invoicesData } = await supabase
      .from('subscription_invoices')
      .select('*')
      .order('created_at', { ascending: false });

    const storesArray = storesData || [];
    const invoicesArray = invoicesData || [];

    // Enrich stores with owner info
    const enrichedStores = await Promise.all(
      storesArray.map(async (store: any) => {
        const { data: profile } = await supabase
          .from('profiles')
          .select('email, full_name')
          .eq('user_id', store.owner_id)
          .maybeSingle();

        const pending = invoicesArray.find(
          (inv: any) => inv.store_id === store.id && inv.status === 'pending' && inv.payment_reference
        );

        return {
          ...store,
          owner_email: profile?.email,
          owner_name: profile?.full_name,
          pendingInvoice: pending,
        } as StoreSubscription;
      })
    );
    setStores(enrichedStores);

    // Enrich invoices with store info
    const enrichedInvoices = await Promise.all(
      invoicesArray.map(async (invoice: any) => {
        const store = storesArray.find((s: any) => s.id === invoice.store_id);
        return {
          ...invoice,
          store_name: store?.name,
          store_slug: store?.slug,
          owner_id: store?.owner_id,
        } as SubscriptionInvoice;
      })
    );
    setInvoices(enrichedInvoices);

    setLoading(false);
  }

  async function approvePayment() {
    if (!reviewingInvoice) return;
    setProcessing(true);

    // Update invoice
    await supabase
      .from('subscription_invoices')
      .update({
        status: 'paid',
        paid_at: new Date().toISOString(),
        notes: adminNotes ? `${reviewingInvoice.notes || ''}\n\nApproved: ${adminNotes}` : reviewingInvoice.notes,
      })
      .eq('id', reviewingInvoice.id);

    // Activate store
    await supabase
      .from('stores')
      .update({
        subscription_status: 'active',
        trial_ends_at: null,
      })
      .eq('id', reviewingInvoice.store_id);

    // Send notification email
    if (reviewingInvoice.owner_id) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('email')
        .eq('user_id', reviewingInvoice.owner_id)
        .maybeSingle();

      if (profile?.email) {
        await supabase.functions.invoke('send-subscription-email', {
          body: {
            type: 'approved',
            merchantEmail: profile.email,
            storeName: reviewingInvoice.store_name,
            invoiceNumber: reviewingInvoice.invoice_number,
            amount: reviewingInvoice.amount,
            currency: reviewingInvoice.currency,
          },
        });
      }
    }

    toast({ title: 'Payment approved!', description: 'Store subscription activated.' });
    setReviewingInvoice(null);
    setAdminNotes('');
    fetchData();
    setProcessing(false);
  }

  async function rejectPayment() {
    if (!reviewingInvoice) return;
    setProcessing(true);

    // Keep the payment_reference (receipt number) but mark as rejected in status
    await supabase
      .from('subscription_invoices')
      .update({
        status: 'rejected',
        notes: `${reviewingInvoice.notes || ''}\n\n❌ Rejected: ${adminNotes || 'Payment verification failed'}\nOriginal Reference: ${reviewingInvoice.payment_reference}`,
      })
      .eq('id', reviewingInvoice.id);

    // Send rejection email
    if (reviewingInvoice.owner_id) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('email')
        .eq('user_id', reviewingInvoice.owner_id)
        .maybeSingle();

      if (profile?.email) {
        await supabase.functions.invoke('send-subscription-email', {
          body: {
            type: 'rejected',
            merchantEmail: profile.email,
            storeName: reviewingInvoice.store_name,
            invoiceNumber: reviewingInvoice.invoice_number,
            paymentReference: reviewingInvoice.payment_reference,
            adminNotes,
          },
        });
      }
    }

    toast({ title: 'Payment rejected', description: 'Reference kept for records. Merchant notified.' });
    setReviewingInvoice(null);
    setAdminNotes('');
    fetchData();
    setProcessing(false);
  }

  async function saveStoreChanges() {
    if (!editingStore) return;
    setProcessing(true);

    const updates: any = {
      subscription_plan: editPlan,
      subscription_status: editStatus,
    };

    if (editStatus === 'active') {
      updates.trial_ends_at = null;
    }

    await supabase
      .from('stores')
      .update(updates)
      .eq('id', editingStore.id);

    toast({ title: 'Store updated!' });
    setEditingStore(null);
    fetchData();
    setProcessing(false);
  }

  async function deleteInvoice(invoice: SubscriptionInvoice) {
    if (!confirm(`Delete invoice ${invoice.invoice_number}?`)) return;

    await supabase
      .from('subscription_invoices')
      .delete()
      .eq('id', invoice.id);

    toast({ title: 'Invoice deleted' });
    fetchData();
  }

  // Stats
  const pendingVerifications = invoices.filter(inv => inv.status === 'pending' && inv.payment_reference);
  const activeStores = stores.filter(s => s.subscription_status === 'active').length;
  const trialStores = stores.filter(s => s.subscription_status === 'trial').length;
  const totalRevenue = invoices.filter(i => i.status === 'paid').reduce((sum, i) => sum + i.amount, 0);

  // Filtered data
  const filteredInvoices = invoices.filter(inv => {
    const matchesSearch = 
      inv.invoice_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.store_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.payment_reference?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || inv.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <AlertTriangle className="h-12 w-12 text-destructive mb-4" />
        <h2 className="text-xl font-bold mb-2">Access Denied</h2>
        <p className="text-muted-foreground">Admin access required.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                <Clock className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{pendingVerifications.length}</p>
                <p className="text-sm text-muted-foreground">Pending Verification</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{activeStores}</p>
                <p className="text-sm text-muted-foreground">Active Subscriptions</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{trialStores}</p>
                <p className="text-sm text-muted-foreground">Trial Users</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">${totalRevenue.toLocaleString()}</p>
                <p className="text-sm text-muted-foreground">Total Revenue</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pending Verifications Alert */}
      {pendingVerifications.length > 0 && (
        <Alert className="border-amber-200 bg-amber-50 dark:bg-amber-950/20">
          <Clock className="h-4 w-4 text-amber-600" />
          <AlertTitle className="text-amber-800 dark:text-amber-200">
            {pendingVerifications.length} Payment{pendingVerifications.length > 1 ? 's' : ''} Awaiting Verification
          </AlertTitle>
          <AlertDescription className="text-amber-700 dark:text-amber-300">
            <div className="mt-2 space-y-2">
              {pendingVerifications.slice(0, 3).map(inv => (
                <div key={inv.id} className="flex items-center justify-between">
                  <span>{inv.store_name} - ${inv.amount} (Ref: {inv.payment_reference})</span>
                  <Button size="sm" variant="outline" onClick={() => setReviewingInvoice(inv)}>
                    Review
                  </Button>
                </div>
              ))}
            </div>
          </AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="invoices">
        <TabsList>
          <TabsTrigger value="invoices" className="gap-2">
            <FileText className="h-4 w-4" />
            Invoices
          </TabsTrigger>
          <TabsTrigger value="stores" className="gap-2">
            <Store className="h-4 w-4" />
            Stores
          </TabsTrigger>
        </TabsList>

        {/* Invoices Tab */}
        <TabsContent value="invoices" className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search invoices..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="overdue">Overdue</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Card>
            <ScrollArea className="h-[500px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice</TableHead>
                    <TableHead>Store</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Payment Ref</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="w-12"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredInvoices.map((invoice) => (
                    <TableRow key={invoice.id}>
                      <TableCell className="font-mono text-sm">{invoice.invoice_number}</TableCell>
                      <TableCell>{invoice.store_name || 'Unknown'}</TableCell>
                      <TableCell className="font-medium">${invoice.amount}</TableCell>
                      <TableCell><InvoiceStatusBadge status={invoice.status} /></TableCell>
                      <TableCell>
                        {invoice.payment_reference ? (
                          <code className="text-xs bg-muted px-2 py-1 rounded">{invoice.payment_reference}</code>
                        ) : '-'}
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {format(new Date(invoice.created_at), 'MMM d, yyyy')}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {invoice.status === 'pending' && invoice.payment_reference && (
                              <DropdownMenuItem onClick={() => setReviewingInvoice(invoice)}>
                                <Eye className="h-4 w-4 mr-2" />
                                Review Payment
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem 
                              onClick={() => deleteInvoice(invoice)}
                              className="text-destructive"
                            >
                              <Ban className="h-4 w-4 mr-2" />
                              Delete Invoice
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                  {filteredInvoices.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                        No invoices found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </ScrollArea>
          </Card>
        </TabsContent>

        {/* Stores Tab */}
        <TabsContent value="stores" className="space-y-4">
          <Card>
            <ScrollArea className="h-[500px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Store</TableHead>
                    <TableHead>Owner</TableHead>
                    <TableHead>Plan</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Trial Ends</TableHead>
                    <TableHead className="w-12"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stores.map((store) => (
                    <TableRow key={store.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{store.name}</p>
                          <p className="text-xs text-muted-foreground">{store.slug}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="text-sm">{store.owner_name || 'Unknown'}</p>
                          <p className="text-xs text-muted-foreground">{store.owner_email}</p>
                        </div>
                      </TableCell>
                      <TableCell><PlanBadge planId={store.subscription_plan as PlanId} /></TableCell>
                      <TableCell><SubscriptionStatusBadge status={store.subscription_status} /></TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {store.trial_ends_at ? format(new Date(store.trial_ends_at), 'MMM d, yyyy') : '-'}
                      </TableCell>
                      <TableCell>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => {
                            setEditingStore(store);
                            setEditPlan(store.subscription_plan as PlanId);
                            setEditStatus(store.subscription_status);
                          }}
                        >
                          Edit
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Review Payment Dialog */}
      <Dialog open={!!reviewingInvoice} onOpenChange={() => setReviewingInvoice(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Review Payment</DialogTitle>
            <DialogDescription>
              Verify the payment and approve or reject
            </DialogDescription>
          </DialogHeader>
          
          {reviewingInvoice && (
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-muted space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Store</span>
                  <span className="font-medium">{reviewingInvoice.store_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Invoice</span>
                  <span className="font-mono text-sm">{reviewingInvoice.invoice_number}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Amount</span>
                  <span className="font-bold">${reviewingInvoice.amount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Method</span>
                  <span>{reviewingInvoice.payment_method === 'whish_transfer' ? 'Whish' : 'OMT'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Reference</span>
                  <code className="bg-background px-2 py-0.5 rounded text-sm">{reviewingInvoice.payment_reference}</code>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Admin Notes (optional)</Label>
                <Textarea
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Add notes about this payment..."
                  rows={3}
                />
              </div>
            </div>
          )}
          
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setReviewingInvoice(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={rejectPayment} disabled={processing}>
              {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <XCircle className="h-4 w-4 mr-2" />}
              Reject
            </Button>
            <Button onClick={approvePayment} disabled={processing}>
              {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4 mr-2" />}
              Approve
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Store Dialog */}
      <Dialog open={!!editingStore} onOpenChange={() => setEditingStore(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Subscription</DialogTitle>
            <DialogDescription>
              Update {editingStore?.name}'s subscription
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Plan</Label>
              <Select value={editPlan} onValueChange={(v) => setEditPlan(v as PlanId)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SUBSCRIPTION_PLANS.map(plan => (
                    <SelectItem key={plan} value={plan}>
                      {PLANS[plan].name} - {PLANS[plan].priceLabel}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={editStatus} onValueChange={setEditStatus}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SUBSCRIPTION_STATUSES.map(status => (
                    <SelectItem key={status} value={status}>
                      {status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingStore(null)}>
              Cancel
            </Button>
            <Button onClick={saveStoreChanges} disabled={processing}>
              {processing && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
