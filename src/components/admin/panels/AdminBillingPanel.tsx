// Admin Billing Panel - Subscriptions & Payments
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { 
  CreditCard, DollarSign, Clock, CheckCircle, XCircle, AlertCircle,
  Loader2, Store, ArrowRight
} from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';

interface Invoice {
  id: string;
  invoice_number: string;
  amount: number;
  status: string;
  payment_reference?: string;
  created_at: string;
  store_id: string;
  store_name?: string;
}

export function AdminBillingPanel() {
  const { toast } = useToast();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('pending');
  const [reviewInvoice, setReviewInvoice] = useState<Invoice | null>(null);

  const hasPaymentReference = (invoice: Invoice) =>
    typeof invoice.payment_reference === 'string' && invoice.payment_reference.trim().length > 0;

  const isPendingReview = (invoice: Invoice) =>
    ['pending', 'submitted', 'pending_verification', 'awaiting_verification'].includes(invoice.status) &&
    hasPaymentReference(invoice);

  useEffect(() => {
    fetchInvoices();
  }, []);

  async function fetchInvoices() {
    setLoading(true);
    
    const { data, error } = await supabase
      .from('subscription_invoices')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      toast({ variant: 'destructive', title: 'Error loading invoices' });
      setLoading(false);
      return;
    }

    // Enrich with store names
    const enriched = await Promise.all(
      (data || []).map(async (inv) => {
        const { data: store } = await supabase
          .from('stores')
          .select('name')
          .eq('id', inv.store_id)
          .maybeSingle();
        return { ...inv, store_name: store?.name };
      })
    );

    setInvoices(enriched);
    setLoading(false);
  }

  async function approvePayment(invoiceId: string) {
    setProcessing(invoiceId);
    
    const { error } = await supabase
      .from('subscription_invoices')
      .update({ status: 'paid', paid_at: new Date().toISOString() })
      .eq('id', invoiceId);

    if (error) {
      toast({ variant: 'destructive', title: 'Failed to approve payment' });
    } else {
      toast({ title: 'Payment approved' });
      fetchInvoices();
    }
    
    setProcessing(null);
  }

  async function rejectPayment(invoiceId: string) {
    setProcessing(invoiceId);
    
    const { error } = await supabase
      .from('subscription_invoices')
      .update({ status: 'rejected' })
      .eq('id', invoiceId);

    if (error) {
      toast({ variant: 'destructive', title: 'Failed to reject payment' });
    } else {
      toast({ title: 'Payment rejected' });
      fetchInvoices();
    }
    
    setProcessing(null);
  }

  const pendingInvoices = invoices.filter(isPendingReview);
  const paidInvoices = invoices.filter((i) => i.status === 'paid');
  const allPending = invoices.filter((i) => i.status === 'pending');

  const totalPaid = paidInvoices.reduce((sum, i) => sum + i.amount, 0);
  const totalPending = allPending.reduce((sum, i) => sum + i.amount, 0);

  const getStatusBadge = (status: string, hasRef: boolean) => {
    if (status === 'paid') {
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">Paid</Badge>;
    }
    if (status === 'pending' && hasRef) {
      return <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">Awaiting Verification</Badge>;
    }
    if (status === 'pending') {
      return <Badge variant="secondary">Pending</Badge>;
    }
    if (status === 'failed' || status === 'rejected') {
      return <Badge variant="destructive">Failed</Badge>;
    }
    return <Badge variant="outline">{status}</Badge>;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
                <DollarSign className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">${totalPaid.toFixed(2)}</p>
                <p className="text-xs text-muted-foreground">Total Collected</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-amber-100 dark:bg-amber-900/20 flex items-center justify-center">
                <Clock className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">${totalPending.toFixed(2)}</p>
                <p className="text-xs text-muted-foreground">Pending</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center">
                <AlertCircle className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{pendingInvoices.length}</p>
                <p className="text-xs text-muted-foreground">Awaiting Review</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <CreditCard className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{invoices.length}</p>
                <p className="text-xs text-muted-foreground">Total Invoices</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pending Verification Alert */}
      {pendingInvoices.length > 0 && (
        <Card className="border-amber-200 bg-amber-50 dark:bg-amber-950/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-amber-600" />
              {pendingInvoices.length} Payment{pendingInvoices.length > 1 ? 's' : ''} Awaiting Verification
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              These merchants have submitted payment references and are waiting for approval.
            </p>
            <div className="space-y-2">
              {pendingInvoices.slice(0, 3).map(inv => (
                <div key={inv.id} className="flex items-center justify-between p-3 bg-background rounded-lg border">
                  <div>
                    <p className="font-medium text-sm">{inv.store_name}</p>
                    <p className="text-xs text-muted-foreground">{inv.invoice_number} • Ref: {inv.payment_reference}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold">${inv.amount}</p>
                    <Button 
                      size="sm" 
                      onClick={() => approvePayment(inv.id)}
                      disabled={processing === inv.id}
                    >
                      {processing === inv.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <CheckCircle className="h-3 w-3 mr-1" />}
                      Approve
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => rejectPayment(inv.id)}
                      disabled={processing === inv.id}
                    >
                      <XCircle className="h-3 w-3 mr-1" />
                      Reject
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Invoices Table */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="review">
            Pending Review ({pendingInvoices.length})
          </TabsTrigger>
          <TabsTrigger value="pending">
            Pending ({allPending.length})
          </TabsTrigger>
          <TabsTrigger value="paid">
            Paid ({paidInvoices.length})
          </TabsTrigger>
          <TabsTrigger value="all">
            All ({invoices.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-4">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice</TableHead>
                    <TableHead>Store</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Reference</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="w-10"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(
                    activeTab === 'review'
                      ? pendingInvoices
                      : activeTab === 'pending'
                        ? allPending
                        : activeTab === 'paid'
                          ? paidInvoices
                          : invoices
                  ).map((inv) => (
                    <TableRow key={inv.id}>
                      <TableCell className="font-medium">{inv.invoice_number}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Store className="h-4 w-4 text-muted-foreground" />
                          {inv.store_name || 'Unknown'}
                        </div>
                      </TableCell>
                      <TableCell className="font-semibold">${inv.amount}</TableCell>
                      <TableCell>{getStatusBadge(inv.status, hasPaymentReference(inv))}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {inv.payment_reference || '-'}
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {format(new Date(inv.created_at), 'MMM d, yyyy')}
                      </TableCell>
                      <TableCell>
                        {isPendingReview(inv) && activeTab === 'review' && (
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setReviewInvoice(inv)}
                            >
                              Review
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => approvePayment(inv.id)}
                              disabled={processing === inv.id}
                            >
                              {processing === inv.id ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <CheckCircle className="h-3 w-3 mr-1" />
                              )}
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => rejectPayment(inv.id)}
                              disabled={processing === inv.id}
                            >
                              <XCircle className="h-3 w-3 mr-1" />
                              Reject
                            </Button>
                          </div>
                        )}
                        {isPendingReview(inv) && activeTab === 'pending' && (
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              onClick={() => approvePayment(inv.id)}
                              disabled={processing === inv.id}
                            >
                              {processing === inv.id ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <CheckCircle className="h-3 w-3 mr-1" />
                              )}
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => rejectPayment(inv.id)}
                              disabled={processing === inv.id}
                            >
                              <XCircle className="h-3 w-3 mr-1" />
                              Reject
                            </Button>
                          </div>
                        )}
                        {isPendingReview(inv) && activeTab !== 'pending' && activeTab !== 'review' && (
                          <div className="flex gap-1">
                            <Button 
                              size="icon" 
                              variant="ghost" 
                              className="h-7 w-7"
                              onClick={() => approvePayment(inv.id)}
                              disabled={processing === inv.id}
                            >
                              <CheckCircle className="h-4 w-4 text-green-600" />
                            </Button>
                            <Button 
                              size="icon" 
                              variant="ghost" 
                              className="h-7 w-7"
                              onClick={() => rejectPayment(inv.id)}
                              disabled={processing === inv.id}
                            >
                              <XCircle className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                  {(
                    activeTab === 'review'
                      ? pendingInvoices
                      : activeTab === 'pending'
                        ? allPending
                        : activeTab === 'paid'
                          ? paidInvoices
                          : invoices
                  ).length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                        No invoices found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      <Dialog open={!!reviewInvoice} onOpenChange={(open) => !open && setReviewInvoice(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Review Payment</DialogTitle>
            <DialogDescription>Verify the submitted payment reference before approving.</DialogDescription>
          </DialogHeader>
          {reviewInvoice && (
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Store</span>
                <span className="font-medium">{reviewInvoice.store_name || 'Unknown'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Invoice</span>
                <span className="font-mono">{reviewInvoice.invoice_number}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Amount</span>
                <span className="font-semibold">${reviewInvoice.amount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Reference</span>
                <span className="font-mono">{reviewInvoice.payment_reference}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Submitted</span>
                <span>{format(new Date(reviewInvoice.created_at), 'MMM d, yyyy')}</span>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setReviewInvoice(null)}>
              Close
            </Button>
            {reviewInvoice && (
              <>
                <Button
                  variant="outline"
                  onClick={() => rejectPayment(reviewInvoice.id)}
                  disabled={processing === reviewInvoice.id}
                >
                  {processing === reviewInvoice.id ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <XCircle className="h-3 w-3 mr-1" />
                  )}
                  Reject
                </Button>
                <Button
                  onClick={() => approvePayment(reviewInvoice.id)}
                  disabled={processing === reviewInvoice.id}
                >
                  {processing === reviewInvoice.id ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <CheckCircle className="h-3 w-3 mr-1" />
                  )}
                  Approve
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
