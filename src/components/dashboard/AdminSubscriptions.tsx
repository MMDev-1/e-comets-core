import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { Loader2, CheckCircle2, XCircle, Search, Store, CreditCard, AlertTriangle, Bell, Settings, Edit, Eye, Trash2, MoreHorizontal, DollarSign } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { format, addMonths } from 'date-fns';

interface AdminNotification {
  id: string;
  type: string;
  title: string;
  message: string;
  store_id: string | null;
  is_read: boolean;
  metadata: Record<string, any>;
  created_at: string;
}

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
  stores?: {
    name: string;
    slug: string;
    owner_id: string;
  };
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
  owner_phone?: string;
  pendingInvoice?: SubscriptionInvoice;
}

const SUBSCRIPTION_PLANS = ['starter', 'grow', 'business', 'enterprise'];
const SUBSCRIPTION_STATUSES = ['trial', 'active', 'past_due', 'canceled', 'paused'];

export function AdminSubscriptions() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [invoices, setInvoices] = useState<SubscriptionInvoice[]>([]);
  const [stores, setStores] = useState<StoreSubscription[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedInvoice, setSelectedInvoice] = useState<SubscriptionInvoice | null>(null);
  const [viewingInvoice, setViewingInvoice] = useState<SubscriptionInvoice | null>(null);
  const [approving, setApproving] = useState(false);
  const [adminNotes, setAdminNotes] = useState('');
  
  // Store edit dialog state
  const [editingStore, setEditingStore] = useState<StoreSubscription | null>(null);
  const [editPlan, setEditPlan] = useState('');
  const [editStatus, setEditStatus] = useState('');
  const [savingStore, setSavingStore] = useState(false);
  
  // Manual payment dialog
  const [markingPaidInvoice, setMarkingPaidInvoice] = useState<SubscriptionInvoice | null>(null);
  const [paymentReference, setPaymentReference] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('manual');

  useEffect(() => {
    if (user) checkAdminAndFetch();
  }, [user]);

  async function checkAdminAndFetch() {
    if (!user) return;

    const { data: roleData } = await (supabase as any)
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
    // Fetch notifications
    const { data: notifData } = await (supabase as any)
      .from('admin_notifications')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);
    
    setNotifications(notifData || []);

    // Fetch all stores with subscription info
    const { data: storesData } = await (supabase as any)
      .from('stores')
      .select('id, name, slug, owner_id, subscription_status, subscription_plan, trial_ends_at')
      .order('created_at', { ascending: false });

    // Fetch all invoices
    const { data: invoicesData } = await (supabase as any)
      .from('subscription_invoices')
      .select('*')
      .order('created_at', { ascending: false });

    const storesArray = storesData || [];
    const invoicesArray = invoicesData || [];

    // Enrich stores with owner info and pending invoices
    const storesWithInfo = await Promise.all(
      storesArray.map(async (store: any) => {
        const { data: profile } = await (supabase as any)
          .from('profiles')
          .select('email, full_name, phone')
          .eq('user_id', store.owner_id)
          .maybeSingle();

        const pendingInvoice = invoicesArray.find(
          (inv: any) => inv.store_id === store.id && inv.status === 'pending'
        );

        return {
          ...store,
          owner_email: profile?.email,
          owner_name: profile?.full_name,
          owner_phone: profile?.phone,
          pendingInvoice,
        } as StoreSubscription;
      })
    );
    setStores(storesWithInfo);

    // Fetch store names for invoices
    const enrichedInvoices = await Promise.all(
      invoicesArray.map(async (invoice: any) => {
        const { data: storeData } = await (supabase as any)
          .from('stores')
          .select('name, slug, owner_id')
          .eq('id', invoice.store_id)
          .maybeSingle();
        return { ...invoice, stores: storeData || undefined } as SubscriptionInvoice;
      })
    );
    setInvoices(enrichedInvoices);

    setLoading(false);
  }

  async function markNotificationRead(id: string) {
    await (supabase as any)
      .from('admin_notifications')
      .update({ is_read: true })
      .eq('id', id);
    
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
  }

  async function clearAllNotifications() {
    await (supabase as any)
      .from('admin_notifications')
      .update({ is_read: true })
      .eq('is_read', false);
    
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    toast({ title: 'All notifications marked as read' });
  }

  async function sendNotificationEmail(
    type: 'approved' | 'rejected',
    invoice: SubscriptionInvoice,
    merchantEmail: string
  ) {
    try {
      const { error } = await supabase.functions.invoke('send-subscription-email', {
        body: {
          type,
          merchantEmail,
          storeName: invoice.stores?.name || 'Your Store',
          invoiceNumber: invoice.invoice_number,
          amount: invoice.amount,
          currency: invoice.currency,
          adminNotes: adminNotes || undefined,
        },
      });

      if (error) {
        console.error('Failed to send notification email:', error);
      }
    } catch (err) {
      console.error('Error sending notification email:', err);
    }
  }

  async function getMerchantEmail(ownerId: string): Promise<string | null> {
    const { data } = await (supabase as any)
      .from('profiles')
      .select('email')
      .eq('user_id', ownerId)
      .maybeSingle();
    return data?.email || null;
  }

  async function approvePayment(invoice: SubscriptionInvoice) {
    setApproving(true);

    const { error: invoiceError } = await (supabase as any)
      .from('subscription_invoices')
      .update({
        status: 'paid',
        paid_at: new Date().toISOString(),
        notes: adminNotes ? `${invoice.notes || ''}\n\nAdmin: ${adminNotes}` : invoice.notes,
      })
      .eq('id', invoice.id);

    if (invoiceError) {
      toast({ title: 'Error', description: 'Failed to update invoice', variant: 'destructive' });
      setApproving(false);
      return;
    }

    const { error: storeError } = await (supabase as any)
      .from('stores')
      .update({
        subscription_status: 'active',
        trial_ends_at: null,
      })
      .eq('id', invoice.store_id);

    if (storeError) {
      toast({ title: 'Error', description: 'Failed to update store subscription', variant: 'destructive' });
    } else {
      if (invoice.stores?.owner_id) {
        const merchantEmail = await getMerchantEmail(invoice.stores.owner_id);
        if (merchantEmail) {
          await sendNotificationEmail('approved', invoice, merchantEmail);
        }
      }

      toast({ title: 'Payment approved!', description: 'Subscription activated and merchant notified.' });
      setSelectedInvoice(null);
      setAdminNotes('');
      fetchData();
    }

    setApproving(false);
  }

  async function rejectPayment(invoice: SubscriptionInvoice) {
    setApproving(true);

    const { error } = await (supabase as any)
      .from('subscription_invoices')
      .update({
        status: 'pending',
        payment_reference: null,
        payment_method: null,
        notes: adminNotes ? `${invoice.notes || ''}\n\nRejected: ${adminNotes}` : invoice.notes,
      })
      .eq('id', invoice.id);

    if (error) {
      toast({ title: 'Error', description: 'Failed to reject payment', variant: 'destructive' });
    } else {
      if (invoice.stores?.owner_id) {
        const merchantEmail = await getMerchantEmail(invoice.stores.owner_id);
        if (merchantEmail) {
          await sendNotificationEmail('rejected', invoice, merchantEmail);
        }
      }

      toast({ title: 'Payment rejected', description: 'Merchant has been notified via email.' });
      setSelectedInvoice(null);
      setAdminNotes('');
      fetchData();
    }

    setApproving(false);
  }

  async function openEditStore(store: StoreSubscription) {
    setEditingStore(store);
    setEditPlan(store.subscription_plan);
    setEditStatus(store.subscription_status);
  }

  async function saveStoreChanges() {
    if (!editingStore) return;
    
    setSavingStore(true);
    
    const updates: any = {
      subscription_plan: editPlan,
      subscription_status: editStatus,
    };
    
    // Clear trial_ends_at if status is changed to active
    if (editStatus === 'active') {
      updates.trial_ends_at = null;
    }
    
    const { error } = await (supabase as any)
      .from('stores')
      .update(updates)
      .eq('id', editingStore.id);

    if (error) {
      toast({ title: 'Error', description: 'Failed to update store', variant: 'destructive' });
    } else {
      toast({ title: 'Store updated!', description: `${editingStore.name} subscription has been updated.` });
      setEditingStore(null);
      fetchData();
    }
    
    setSavingStore(false);
  }

  async function markInvoicePaid(invoice: SubscriptionInvoice) {
    setApproving(true);

    const { error: invoiceError } = await (supabase as any)
      .from('subscription_invoices')
      .update({
        status: 'paid',
        paid_at: new Date().toISOString(),
        payment_method: paymentMethod || 'manual',
        payment_reference: paymentReference || `ADMIN-${Date.now()}`,
        notes: adminNotes ? `${invoice.notes || ''}\n\nAdmin marked paid: ${adminNotes}` : invoice.notes,
      })
      .eq('id', invoice.id);

    if (invoiceError) {
      toast({ title: 'Error', description: 'Failed to update invoice', variant: 'destructive' });
      setApproving(false);
      return;
    }

    const { error: storeError } = await (supabase as any)
      .from('stores')
      .update({
        subscription_status: 'active',
        trial_ends_at: null,
      })
      .eq('id', invoice.store_id);

    if (storeError) {
      toast({ title: 'Error', description: 'Failed to update store subscription', variant: 'destructive' });
    } else {
      toast({ title: 'Invoice marked as paid!', description: 'Subscription activated.' });
      setMarkingPaidInvoice(null);
      setPaymentReference('');
      setPaymentMethod('manual');
      setAdminNotes('');
      fetchData();
    }

    setApproving(false);
  }

  async function updateInvoiceStatus(invoice: SubscriptionInvoice, newStatus: string) {
    const updates: any = { status: newStatus };
    
    if (newStatus === 'paid') {
      updates.paid_at = new Date().toISOString();
    } else if (newStatus === 'pending') {
      updates.paid_at = null;
    }

    const { error } = await (supabase as any)
      .from('subscription_invoices')
      .update(updates)
      .eq('id', invoice.id);

    if (error) {
      toast({ title: 'Error', description: 'Failed to update invoice status', variant: 'destructive' });
    } else {
      toast({ title: `Invoice marked as ${newStatus}` });
      
      // If marking as paid, also activate the store subscription
      if (newStatus === 'paid') {
        await (supabase as any)
          .from('stores')
          .update({ subscription_status: 'active', trial_ends_at: null })
          .eq('id', invoice.store_id);
      }
      
      fetchData();
    }
  }

  async function deleteInvoice(invoice: SubscriptionInvoice) {
    if (!confirm(`Are you sure you want to delete invoice ${invoice.invoice_number}?`)) return;

    const { error } = await (supabase as any)
      .from('subscription_invoices')
      .delete()
      .eq('id', invoice.id);

    if (error) {
      toast({ title: 'Error', description: 'Failed to delete invoice', variant: 'destructive' });
    } else {
      toast({ title: 'Invoice deleted' });
      fetchData();
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return <Badge className="bg-green-500 hover:bg-green-600">Paid</Badge>;
      case 'pending':
        return <Badge variant="outline" className="border-amber-500 text-amber-600">Pending</Badge>;
      case 'overdue':
        return <Badge variant="destructive">Overdue</Badge>;
      case 'rejected':
        return <Badge variant="destructive" className="bg-red-600 hover:bg-red-700">Rejected</Badge>;
      case 'active':
        return <Badge className="bg-green-500 hover:bg-green-600">Active</Badge>;
      case 'trial':
        return <Badge className="bg-blue-500 hover:bg-blue-600">Trial</Badge>;
      case 'past_due':
        return <Badge variant="destructive">Past Due</Badge>;
      case 'canceled':
        return <Badge variant="outline">Canceled</Badge>;
      case 'paused':
        return <Badge variant="secondary">Paused</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getPlanBadge = (plan: string) => {
    switch (plan) {
      case 'enterprise':
        return <Badge className="bg-purple-500 hover:bg-purple-600">Enterprise</Badge>;
      case 'business':
        return <Badge className="bg-amber-500 hover:bg-amber-600">Business</Badge>;
      case 'grow':
        return <Badge className="bg-emerald-500 hover:bg-emerald-600">Grow</Badge>;
      default:
        return <Badge variant="outline">Starter</Badge>;
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'new_store':
        return <Store className="h-4 w-4 text-muted-foreground" />;
      case 'payment_submitted':
        return <CreditCard className="h-4 w-4 text-muted-foreground" />;
      default:
        return <Bell className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const filteredInvoices = invoices.filter(inv => {
    const matchesSearch = inv.invoice_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.stores?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.payment_reference?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || inv.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const pendingVerifications = invoices.filter(inv => inv.status === 'pending' && inv.payment_reference);
  const unreadNotifications = notifications.filter(n => !n.is_read);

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
        <p className="text-muted-foreground">You don't have admin permissions to view this page.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Subscription Management</h2>
          <p className="text-muted-foreground">Verify payments and manage merchant subscriptions</p>
        </div>
      </div>

      {/* Notifications Section */}
      {unreadNotifications.length > 0 && (
        <Card className="border-border">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Bell className="h-5 w-5 text-muted-foreground" />
                Notifications ({unreadNotifications.length})
              </CardTitle>
              <Button variant="ghost" size="sm" onClick={clearAllNotifications}>
                Mark all read
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {unreadNotifications.slice(0, 5).map((notif) => (
              <div 
                key={notif.id} 
                className="flex items-start gap-3 p-3 bg-background rounded-lg border cursor-pointer hover:bg-muted/50"
                onClick={() => markNotificationRead(notif.id)}
              >
                {getNotificationIcon(notif.type)}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">{notif.title}</p>
                  <p className="text-sm text-muted-foreground truncate">{notif.message}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {format(new Date(notif.created_at), 'MMM d, h:mm a')}
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Pending Verifications Alert */}
      {pendingVerifications.length > 0 && (
        <Card className="border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <CreditCard className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="font-medium">
                  {pendingVerifications.length} payment{pendingVerifications.length > 1 ? 's' : ''} awaiting verification
                </p>
                <p className="text-sm text-muted-foreground">
                  Review and approve merchant payments below
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{stores.length}</div>
            <p className="text-sm text-muted-foreground">Total Stores</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">
              {stores.filter(s => s.subscription_status === 'active').length}
            </div>
            <p className="text-sm text-muted-foreground">Active Subscriptions</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">
              {stores.filter(s => s.subscription_status === 'trial').length}
            </div>
            <p className="text-sm text-muted-foreground">On Trial</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">
              {pendingVerifications.length}
            </div>
            <p className="text-sm text-muted-foreground">Pending Verification</p>
          </CardContent>
        </Card>
      </div>

      {/* Invoices Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Invoices</CardTitle>
              <CardDescription>All subscription invoices</CardDescription>
            </div>
            <div className="flex gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 w-64"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                  <SelectItem value="overdue">Overdue</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invoice</TableHead>
                <TableHead>Store</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Payment Method</TableHead>
                <TableHead>Reference</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredInvoices.map((invoice) => (
                <TableRow key={invoice.id} className={invoice.payment_reference && invoice.status === 'pending' ? 'bg-amber-50 dark:bg-amber-950/20' : ''}>
                  <TableCell className="font-mono text-sm">{invoice.invoice_number}</TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium">{invoice.stores?.name || 'Unknown'}</p>
                      <p className="text-xs text-muted-foreground">{invoice.stores?.slug}</p>
                    </div>
                  </TableCell>
                  <TableCell>${invoice.amount} {invoice.currency}</TableCell>
                  <TableCell>
                    {invoice.payment_method ? (
                      <Badge variant="outline">{invoice.payment_method.replace('_', ' ')}</Badge>
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </TableCell>
                  <TableCell className="font-mono text-sm">{invoice.payment_reference || '-'}</TableCell>
                  <TableCell>{getStatusBadge(invoice.status)}</TableCell>
                  <TableCell>{format(new Date(invoice.created_at), 'MMM d, yyyy')}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setViewingInvoice(invoice)}>
                          <Eye className="h-4 w-4 mr-2" />
                          View Details
                        </DropdownMenuItem>
                        {invoice.status === 'pending' && invoice.payment_reference && (
                          <DropdownMenuItem onClick={() => setSelectedInvoice(invoice)}>
                            <CheckCircle2 className="h-4 w-4 mr-2" />
                            Review Payment
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        {invoice.status !== 'paid' && (
                          <DropdownMenuItem onClick={() => setMarkingPaidInvoice(invoice)}>
                            <DollarSign className="h-4 w-4 mr-2" />
                            Mark as Paid
                          </DropdownMenuItem>
                        )}
                        {invoice.status !== 'pending' && (
                          <DropdownMenuItem onClick={() => updateInvoiceStatus(invoice, 'pending')}>
                            <AlertTriangle className="h-4 w-4 mr-2" />
                            Mark as Pending
                          </DropdownMenuItem>
                        )}
                        {invoice.status !== 'rejected' && invoice.payment_reference && (
                          <DropdownMenuItem onClick={() => updateInvoiceStatus(invoice, 'rejected')}>
                            <XCircle className="h-4 w-4 mr-2 text-destructive" />
                            Mark as Rejected
                          </DropdownMenuItem>
                        )}
                        {invoice.status !== 'overdue' && (
                          <DropdownMenuItem onClick={() => updateInvoiceStatus(invoice, 'overdue')}>
                            <AlertTriangle className="h-4 w-4 mr-2 text-amber-500" />
                            Mark as Overdue
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          onClick={() => deleteInvoice(invoice)}
                          className="text-destructive focus:text-destructive"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete Invoice
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
              {filteredInvoices.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    No invoices found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* All Stores */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Store className="h-5 w-5" />
            All Stores
          </CardTitle>
          <CardDescription>Manage store subscriptions - click Edit to change plan or status</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Store</TableHead>
                <TableHead>Owner</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Trial Ends</TableHead>
                <TableHead>Pending Invoice</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stores.map((store) => (
                <TableRow key={store.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{store.name}</p>
                      <p className="text-xs text-muted-foreground">/{store.slug}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-0.5">
                      <p className="text-sm font-medium">{store.owner_name || 'No name'}</p>
                      <p className="text-xs text-muted-foreground">{store.owner_email}</p>
                      {store.owner_phone && (
                        <p className="text-xs text-muted-foreground">{store.owner_phone}</p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>{getPlanBadge(store.subscription_plan)}</TableCell>
                  <TableCell>{getStatusBadge(store.subscription_status)}</TableCell>
                  <TableCell>
                    {store.trial_ends_at ? format(new Date(store.trial_ends_at), 'MMM d, yyyy') : '-'}
                  </TableCell>
                  <TableCell>
                    {store.pendingInvoice ? (
                      <Badge variant="outline" className="border-amber-500 text-amber-600">
                        ${store.pendingInvoice.amount}
                      </Badge>
                    ) : (
                      '-'
                    )}
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEditStore(store)}
                    >
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Edit Store Dialog */}
      <Dialog open={!!editingStore} onOpenChange={(open) => !open && setEditingStore(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Store Subscription</DialogTitle>
            <DialogDescription>
              Manually change the subscription plan and status for {editingStore?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Store</Label>
              <p className="text-sm font-medium">{editingStore?.name}</p>
              <p className="text-xs text-muted-foreground">{editingStore?.owner_email}</p>
            </div>
            
            <div className="space-y-2">
              <Label>Subscription Plan</Label>
              <Select value={editPlan} onValueChange={setEditPlan}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SUBSCRIPTION_PLANS.map((plan) => (
                    <SelectItem key={plan} value={plan}>
                      {plan.charAt(0).toUpperCase() + plan.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label>Subscription Status</Label>
              <Select value={editStatus} onValueChange={setEditStatus}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SUBSCRIPTION_STATUSES.map((status) => (
                    <SelectItem key={status} value={status}>
                      {status.replace('_', ' ').charAt(0).toUpperCase() + status.replace('_', ' ').slice(1)}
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
            <Button onClick={saveStoreChanges} disabled={savingStore}>
              {savingStore && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Invoice Details Dialog */}
      <Dialog open={!!viewingInvoice} onOpenChange={(open) => !open && setViewingInvoice(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Invoice Details</DialogTitle>
          </DialogHeader>
          {viewingInvoice && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <Label className="text-muted-foreground">Invoice Number</Label>
                  <p className="font-mono">{viewingInvoice.invoice_number}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Amount</Label>
                  <p className="font-bold">${viewingInvoice.amount} {viewingInvoice.currency}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Store</Label>
                  <p>{viewingInvoice.stores?.name || 'Unknown'}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Status</Label>
                  {getStatusBadge(viewingInvoice.status)}
                </div>
                <div>
                  <Label className="text-muted-foreground">Period</Label>
                  <p className="text-sm">
                    {format(new Date(viewingInvoice.period_start), 'MMM d')} - {format(new Date(viewingInvoice.period_end), 'MMM d, yyyy')}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Due Date</Label>
                  <p>{format(new Date(viewingInvoice.due_date), 'MMM d, yyyy')}</p>
                </div>
                {viewingInvoice.payment_method && (
                  <div>
                    <Label className="text-muted-foreground">Payment Method</Label>
                    <p>{viewingInvoice.payment_method.replace('_', ' ')}</p>
                  </div>
                )}
                {viewingInvoice.payment_reference && (
                  <div>
                    <Label className="text-muted-foreground">Reference</Label>
                    <p className="font-mono text-xs">{viewingInvoice.payment_reference}</p>
                  </div>
                )}
                {viewingInvoice.paid_at && (
                  <div>
                    <Label className="text-muted-foreground">Paid At</Label>
                    <p>{format(new Date(viewingInvoice.paid_at), 'MMM d, yyyy h:mm a')}</p>
                  </div>
                )}
              </div>
              {viewingInvoice.notes && (
                <div>
                  <Label className="text-muted-foreground">Notes</Label>
                  <p className="text-sm bg-muted p-2 rounded whitespace-pre-wrap">{viewingInvoice.notes}</p>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewingInvoice(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Review Payment Dialog */}
      <Dialog open={!!selectedInvoice} onOpenChange={(open) => !open && setSelectedInvoice(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Review Payment</DialogTitle>
          </DialogHeader>
          {selectedInvoice && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <Label className="text-muted-foreground">Invoice</Label>
                  <p className="font-mono">{selectedInvoice.invoice_number}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Amount</Label>
                  <p className="font-bold">${selectedInvoice.amount} {selectedInvoice.currency}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Store</Label>
                  <p>{selectedInvoice.stores?.name}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Payment Method</Label>
                  <p>{selectedInvoice.payment_method?.replace('_', ' ')}</p>
                </div>
                <div className="col-span-2">
                  <Label className="text-muted-foreground">Payment Reference</Label>
                  <p className="font-mono bg-muted p-2 rounded">{selectedInvoice.payment_reference}</p>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Admin Notes (optional)</Label>
                <Textarea
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Add notes about this payment verification..."
                />
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={() => approvePayment(selectedInvoice)}
                  disabled={approving}
                  className="flex-1"
                >
                  {approving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  Approve & Activate
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => rejectPayment(selectedInvoice)}
                  disabled={approving}
                >
                  <XCircle className="h-4 w-4 mr-2" />
                  Reject
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Mark as Paid Dialog */}
      <Dialog open={!!markingPaidInvoice} onOpenChange={(open) => !open && setMarkingPaidInvoice(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Mark Invoice as Paid</DialogTitle>
            <DialogDescription>
              Manually mark this invoice as paid and activate the subscription.
            </DialogDescription>
          </DialogHeader>
          {markingPaidInvoice && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <Label className="text-muted-foreground">Invoice</Label>
                  <p className="font-mono">{markingPaidInvoice.invoice_number}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Amount</Label>
                  <p className="font-bold">${markingPaidInvoice.amount} {markingPaidInvoice.currency}</p>
                </div>
                <div className="col-span-2">
                  <Label className="text-muted-foreground">Store</Label>
                  <p>{markingPaidInvoice.stores?.name || 'Unknown'}</p>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Payment Method</Label>
                <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="manual">Manual</SelectItem>
                    <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="whish_money">Whish Money</SelectItem>
                    <SelectItem value="omt">OMT</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Payment Reference (optional)</Label>
                <Input
                  value={paymentReference}
                  onChange={(e) => setPaymentReference(e.target.value)}
                  placeholder="Enter reference number..."
                />
              </div>

              <div className="space-y-2">
                <Label>Admin Notes (optional)</Label>
                <Textarea
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Add notes..."
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setMarkingPaidInvoice(null)}>
              Cancel
            </Button>
            <Button onClick={() => markingPaidInvoice && markInvoicePaid(markingPaidInvoice)} disabled={approving}>
              {approving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              <CheckCircle2 className="h-4 w-4 mr-2" />
              Mark as Paid
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
