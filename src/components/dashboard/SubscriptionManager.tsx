// Merchant Subscription Manager - Complete subscription workflow
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useStore } from '@/hooks/useStore';
import { useSubscription, getPlanName, SubscriptionPlan } from '@/hooks/useSubscription';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { PLANS, PlanId } from '@/lib/planConfig';
import { PlanCard, InvoiceStatusBadge, SubscriptionStatusBadge } from './PlanCard';
import { 
  Loader2, AlertTriangle, CheckCircle2, Clock, CreditCard, FileText, 
  Banknote, Crown, Check, ArrowRight, XCircle, Phone,
  ShieldCheck, Zap, AlertCircle
} from 'lucide-react';
import { format, differenceInDays, addMonths } from 'date-fns';
import { cn } from '@/lib/utils';

interface SubscriptionInvoice {
  id: string;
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
}

interface PlatformSettings {
  currency: string;
  whish_phone: string;
  omt_account: string;
  payment_instructions: string;
  trial_days: string;
  starter_price: string;
  grow_price: string;
  business_price: string;
}

const DISPLAY_PLANS: SubscriptionPlan[] = ['starter', 'grow', 'business'];

export function SubscriptionManager() {
  const { store, refetchStore } = useStore();
  const subscription = useSubscription(store);
  const { toast } = useToast();
  
  const [invoices, setInvoices] = useState<SubscriptionInvoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [submittingPayment, setSubmittingPayment] = useState(false);
  const [paymentReference, setPaymentReference] = useState('');
  const [selectedMethod, setSelectedMethod] = useState<'whish' | 'omt'>('whish');
  
  // Plan change dialog
  const [changePlanDialogOpen, setChangePlanDialogOpen] = useState(false);
  const [selectedNewPlan, setSelectedNewPlan] = useState<SubscriptionPlan | null>(null);
  const [changingPlan, setChangingPlan] = useState(false);
  
  // Cancel dialog
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [canceling, setCanceling] = useState(false);
  const [resubscribing, setResubscribing] = useState(false);
  
  // Platform settings
  const [settings, setSettings] = useState<PlatformSettings>({
    currency: 'USD',
    whish_phone: '',
    omt_account: '',
    payment_instructions: '',
    trial_days: '7',
    starter_price: '29',
    grow_price: '79',
    business_price: '299',
  });

  const fetchSettings = useCallback(async () => {
    const { data } = await supabase
      .from('subscription_settings')
      .select('setting_key, setting_value');

    if (data) {
      const settingsMap: Record<string, string> = {};
      data.forEach((s: { setting_key: string; setting_value: string }) => {
        settingsMap[s.setting_key] = s.setting_value;
      });
      setSettings(prev => ({ ...prev, ...settingsMap }));
    }
  }, []);

  const fetchInvoices = useCallback(async () => {
    if (!store) return;
    
    const { data } = await supabase
      .from('subscription_invoices')
      .select('*')
      .eq('store_id', store.id)
      .order('created_at', { ascending: false });

    if (data) setInvoices(data as SubscriptionInvoice[]);
    setLoading(false);
  }, [store]);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  useEffect(() => {
    if (store) fetchInvoices();
  }, [store, fetchInvoices]);

  const getPlanPrice = (plan: SubscriptionPlan): number => {
    switch (plan) {
      case 'starter': return parseFloat(settings.starter_price) || 29;
      case 'grow': return parseFloat(settings.grow_price) || 79;
      case 'business': return parseFloat(settings.business_price) || 299;
      case 'enterprise': return 0;
      default: return 29;
    }
  };

  const getSubscriptionStatus = () => {
    if (!store) return { label: 'Unknown', variant: 'secondary' as const, urgent: false };

    const trialEnds = store.trial_ends_at ? new Date(store.trial_ends_at) : null;
    const status = store.subscription_status;

    if (status === 'active') {
      return { label: 'Active', variant: 'default' as const, urgent: false, daysLeft: null };
    }

    if (status === 'trial' && trialEnds) {
      const daysLeft = differenceInDays(trialEnds, new Date());
      if (daysLeft > 7) {
        return { label: 'Trial', variant: 'secondary' as const, urgent: false, daysLeft };
      } else if (daysLeft > 0) {
        return { label: 'Trial Ending', variant: 'warning' as const, urgent: true, daysLeft };
      } else {
        return { label: 'Trial Expired', variant: 'destructive' as const, urgent: true, daysLeft: 0 };
      }
    }

    if (status === 'past_due') {
      return { label: 'Past Due', variant: 'destructive' as const, urgent: true };
    }

    if (status === 'canceled') {
      return { label: 'Canceled', variant: 'outline' as const, urgent: false };
    }

    return { label: status || 'Unknown', variant: 'secondary' as const, urgent: false };
  };

  const statusInfo = getSubscriptionStatus();
  const pendingInvoice = invoices.find(inv => inv.status === 'pending');
  const awaitingVerification = pendingInvoice?.payment_reference;

  // Handle plan selection
  const handleSelectPlan = (planId: PlanId) => {
    if (planId === 'enterprise') {
      window.open('mailto:support@ecomets.com?subject=Enterprise Plan Inquiry', '_blank');
      return;
    }
    if (planId === subscription.plan) return;
    setSelectedNewPlan(planId);
    setChangePlanDialogOpen(true);
  };

  // Confirm plan change
  const confirmPlanChange = async () => {
    if (!store || !selectedNewPlan) return;
    
    setChangingPlan(true);
    
    try {
      const { error } = await supabase
        .from('stores')
        .update({ subscription_plan: selectedNewPlan })
        .eq('id', store.id);

      if (error) throw error;

      if (store.subscription_status !== 'trial') {
        await createInvoice(selectedNewPlan);
      }

      await refetchStore();
      
      toast({ 
        title: 'Plan Changed!', 
        description: `You've switched to the ${getPlanName(selectedNewPlan)} plan.` 
      });
      
      setChangePlanDialogOpen(false);
      setSelectedNewPlan(null);
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
    
    setChangingPlan(false);
  };

  // Create invoice
  const createInvoice = async (plan: SubscriptionPlan = subscription.plan) => {
    if (!store) return;

    const amount = getPlanPrice(plan);
    if (amount === 0) return;

    const now = new Date();
    const invoiceNumber = `INV-${store.slug.toUpperCase().slice(0, 6)}-${format(now, 'yyyyMMdd')}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;

    const { error } = await supabase
      .from('subscription_invoices')
      .insert({
        store_id: store.id,
        invoice_number: invoiceNumber,
        amount,
        currency: settings.currency || 'USD',
        status: 'pending',
        period_start: now.toISOString(),
        period_end: addMonths(now, 1).toISOString(),
        due_date: addMonths(now, 1).toISOString(),
        notes: `${getPlanName(plan)} Plan - Monthly Subscription`,
      });

    if (error) {
      toast({ title: 'Error', description: 'Failed to create invoice', variant: 'destructive' });
    } else {
      toast({ title: 'Invoice Created', description: 'Please complete payment to activate.' });
      fetchInvoices();
    }
  };

  // Submit payment reference
  const handleSubmitPayment = async () => {
    if (!paymentReference.trim() || !pendingInvoice) return;

    setSubmittingPayment(true);

    const { error } = await supabase
      .from('subscription_invoices')
      .update({
        payment_method: selectedMethod === 'whish' ? 'whish_transfer' : 'omt_transfer',
        payment_reference: paymentReference.trim(),
        notes: `${pendingInvoice.notes || ''}\nPayment submitted: ${format(new Date(), 'PPpp')}`,
      })
      .eq('id', pendingInvoice.id);

    if (error) {
      toast({ title: 'Error', description: 'Failed to submit payment', variant: 'destructive' });
    } else {
      toast({ 
        title: 'Payment Submitted!', 
        description: 'We will verify your payment within 24 hours.' 
      });
      setPaymentReference('');
      fetchInvoices();
    }

    setSubmittingPayment(false);
  };

  // Cancel subscription
  const handleCancelSubscription = async () => {
    if (!store) return;
    
    setCanceling(true);
    
    try {
      const { error } = await supabase
        .from('stores')
        .update({ 
          subscription_status: 'canceled',
          is_active: false 
        })
        .eq('id', store.id);

      if (error) throw error;
      
      toast({ 
        title: 'Subscription Canceled', 
        description: 'Your subscription has been canceled. You can resubscribe anytime.' 
      });
      
      await refetchStore();
      setCancelDialogOpen(false);
    } catch (error: any) {
      console.error('Cancel error:', error);
      toast({ 
        title: 'Error', 
        description: error.message || 'Failed to cancel subscription', 
        variant: 'destructive' 
      });
    }
    
    setCanceling(false);
  };

  // Resubscribe after cancellation
  const handleResubscribe = async () => {
    if (!store) return;
    
    setResubscribing(true);
    
    try {
      // Reactivate the store
      const { error: storeError } = await supabase
        .from('stores')
        .update({ 
          subscription_status: 'trial',
          is_active: true,
          trial_ends_at: new Date(Date.now() + (parseInt(settings.trial_days) || 7) * 24 * 60 * 60 * 1000).toISOString()
        })
        .eq('id', store.id);

      if (storeError) throw storeError;
      
      // Create a new invoice for the plan
      await createInvoice(subscription.plan);
      
      toast({ 
        title: 'Welcome Back!', 
        description: 'Your subscription has been reactivated. Complete payment to stay active.' 
      });
      
      await refetchStore();
    } catch (error: any) {
      console.error('Resubscribe error:', error);
      toast({ 
        title: 'Error', 
        description: error.message || 'Failed to resubscribe', 
        variant: 'destructive' 
      });
    }
    
    setResubscribing(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Crown className="h-6 w-6 text-primary" />
            Subscription
          </h2>
          <p className="text-muted-foreground">Manage your plan and billing</p>
        </div>
        <SubscriptionStatusBadge status={store?.subscription_status || 'unknown'} />
      </div>

      {/* Urgent Alerts */}
      {statusInfo.urgent && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>
            {statusInfo.label === 'Trial Ending' && `Your trial ends in ${statusInfo.daysLeft} days`}
            {statusInfo.label === 'Trial Expired' && 'Your trial has expired'}
            {statusInfo.label === 'Past Due' && 'Payment overdue'}
          </AlertTitle>
          <AlertDescription>
            {statusInfo.label === 'Trial Ending' && 'Subscribe now to keep your store active after the trial.'}
            {statusInfo.label === 'Trial Expired' && 'Your store is locked. Subscribe to reactivate.'}
            {statusInfo.label === 'Past Due' && 'Please complete payment to keep your store running.'}
          </AlertDescription>
        </Alert>
      )}

      {/* Awaiting Verification Notice */}
      {awaitingVerification && (
        <Alert className="border-amber-200 bg-amber-50 dark:bg-amber-950/20">
          <Clock className="h-4 w-4 text-amber-600" />
          <AlertTitle className="text-amber-800 dark:text-amber-200">Payment Under Review</AlertTitle>
          <AlertDescription className="text-amber-700 dark:text-amber-300">
            Your payment (Ref: {pendingInvoice?.payment_reference}) is being verified. This usually takes up to 24 hours.
          </AlertDescription>
        </Alert>
      )}

      {/* Current Plan Summary */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-primary" />
                Current Plan
              </CardTitle>
              <CardDescription>
                {store?.subscription_status === 'canceled' 
                  ? 'Your subscription is canceled'
                  : subscription.isTrial 
                    ? `${parseInt(settings.trial_days) || 7}-day free trial`
                    : subscription.isActive ? 'Active subscription' : 'Inactive'}
              </CardDescription>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold">${getPlanPrice(subscription.plan)}</p>
              <p className="text-sm text-muted-foreground">/month</p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50 mb-4">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center text-primary-foreground">
                <Zap className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">{getPlanName(subscription.plan)}</h3>
                <p className="text-sm text-muted-foreground">{PLANS[subscription.plan]?.description}</p>
              </div>
            </div>
            {store?.trial_ends_at && store.subscription_status === 'trial' && (
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Trial ends</p>
                <p className="font-medium">{format(new Date(store.trial_ends_at), 'MMM d, yyyy')}</p>
              </div>
            )}
          </div>

          <div className="flex gap-3">
            {/* Show Resubscribe button when canceled, past_due, or no pending invoice */}
            {store?.subscription_status === 'canceled' && (
              <Button onClick={handleResubscribe} disabled={resubscribing} className="flex-1">
                {resubscribing ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <CreditCard className="h-4 w-4 mr-2" />
                )}
                Resubscribe - ${getPlanPrice(subscription.plan)}/mo
              </Button>
            )}
            {store?.subscription_status === 'past_due' && !pendingInvoice && (
              <Button onClick={() => createInvoice()} className="flex-1">
                <CreditCard className="h-4 w-4 mr-2" />
                Pay Now - ${getPlanPrice(subscription.plan)}/mo
              </Button>
            )}
            {!pendingInvoice && store?.subscription_status === 'trial' && (
              <Button onClick={() => createInvoice()} className="flex-1">
                <CreditCard className="h-4 w-4 mr-2" />
                Subscribe Now - ${getPlanPrice(subscription.plan)}/mo
              </Button>
            )}
            {(store?.subscription_status === 'active' || store?.subscription_status === 'trial') && (
              <Button 
                variant="outline" 
                onClick={() => setCancelDialogOpen(true)}
                className="text-muted-foreground hover:text-destructive hover:border-destructive"
              >
                Cancel Subscription
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Payment Section */}
      {pendingInvoice && !awaitingVerification && (
        <Card className="border-primary">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Banknote className="h-5 w-5 text-primary" />
              Complete Payment
            </CardTitle>
            <CardDescription>
              Invoice #{pendingInvoice.invoice_number} • ${pendingInvoice.amount} {settings.currency}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Payment Method Selection - Only Whish & OMT */}
            <div className="space-y-3">
              <Label>Select Payment Method</Label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => setSelectedMethod('whish')}
                  className={cn(
                    "p-4 rounded-xl border-2 transition-all text-left",
                    selectedMethod === 'whish' 
                      ? "border-primary bg-primary/5" 
                      : "border-border hover:border-primary/50"
                  )}
                >
                  <div className="h-10 w-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center mb-3">
                    <Phone className="h-5 w-5 text-green-600" />
                  </div>
                  <p className="font-semibold">Whish Transfer</p>
                  <p className="text-sm text-muted-foreground">Mobile money transfer</p>
                </button>
                
                <button
                  onClick={() => setSelectedMethod('omt')}
                  className={cn(
                    "p-4 rounded-xl border-2 transition-all text-left",
                    selectedMethod === 'omt' 
                      ? "border-primary bg-primary/5" 
                      : "border-border hover:border-primary/50"
                  )}
                >
                  <div className="h-10 w-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mb-3">
                    <Banknote className="h-5 w-5 text-blue-600" />
                  </div>
                  <p className="font-semibold">OMT Transfer</p>
                  <p className="text-sm text-muted-foreground">Cash transfer service</p>
                </button>
              </div>
            </div>

            {/* Payment Instructions */}
            <div className="p-4 rounded-lg bg-muted/50 border">
              <h4 className="font-medium mb-3 flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Payment Instructions
              </h4>
              {selectedMethod === 'whish' ? (
                <div className="space-y-2 text-sm">
                  {settings.whish_phone ? (
                    <>
                      <p>1. Open your Whish app</p>
                      <p>2. Transfer <strong>${pendingInvoice.amount}</strong> to:</p>
                      <div className="p-3 bg-background rounded-lg border font-mono text-lg">
                        {settings.whish_phone}
                      </div>
                      <p>3. Save the transaction reference number</p>
                      <p>4. Enter the reference below</p>
                    </>
                  ) : (
                    <p className="text-amber-600">Whish Transfer is not configured. Please contact support.</p>
                  )}
                </div>
              ) : (
                <div className="space-y-2 text-sm">
                  {settings.omt_account ? (
                    <>
                      <p>1. Visit your nearest OMT agent</p>
                      <p>2. Send <strong>${pendingInvoice.amount}</strong> to:</p>
                      <div className="p-3 bg-background rounded-lg border font-mono text-lg">
                        {settings.omt_account}
                      </div>
                      <p>3. Keep your receipt with the transaction number</p>
                      <p>4. Enter the reference below</p>
                    </>
                  ) : (
                    <p className="text-amber-600">OMT Transfer is not configured. Please contact support.</p>
                  )}
                </div>
              )}
            </div>

            {/* Reference Input */}
            <div className="space-y-2">
              <Label>Payment Reference Number</Label>
              <div className="flex gap-3">
                <Input
                  value={paymentReference}
                  onChange={(e) => setPaymentReference(e.target.value)}
                  placeholder="Enter your transaction reference"
                  className="flex-1"
                />
                <Button 
                  onClick={handleSubmitPayment} 
                  disabled={submittingPayment || !paymentReference.trim()}
                >
                  {submittingPayment ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                      Submit
                    </>
                  )}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                We'll verify your payment within 24 hours and activate your subscription.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Available Plans */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Available Plans</h3>
          <p className="text-sm text-muted-foreground">Cancel anytime • No hidden fees</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {DISPLAY_PLANS.map((planId) => (
            <PlanCard
              key={planId}
              planId={planId}
              isCurrentPlan={subscription.plan === planId}
              onSelect={handleSelectPlan}
              disabled={!!awaitingVerification}
            />
          ))}
        </div>
        
        {/* Enterprise CTA */}
        <div className="p-4 rounded-lg border-2 border-dashed border-muted-foreground/30 text-center">
          <p className="font-medium">Need more? Contact us for Enterprise pricing</p>
          <p className="text-sm text-muted-foreground mb-3">Custom features, unlimited everything, dedicated support</p>
          <Button variant="outline" onClick={() => handleSelectPlan('enterprise')}>
            Contact Sales
          </Button>
        </div>
      </div>

      {/* Invoice History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Invoice History
          </CardTitle>
          <CardDescription>
            Your billing history and payment receipts
          </CardDescription>
        </CardHeader>
        <CardContent>
          {invoices.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p>No invoices yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {invoices.map((invoice) => (
                <div 
                  key={invoice.id} 
                  className={cn(
                    "p-4 rounded-xl border transition-all",
                    invoice.status === 'paid' && "bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800",
                    invoice.status === 'pending' && invoice.payment_reference && "bg-amber-50/50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800",
                    invoice.status === 'pending' && !invoice.payment_reference && "bg-muted/50 border-border",
                    invoice.status === 'rejected' && "bg-red-50/50 dark:bg-red-950/20 border-red-200 dark:border-red-800"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "h-12 w-12 rounded-xl flex items-center justify-center",
                        invoice.status === 'paid' && "bg-emerald-100 dark:bg-emerald-900/30",
                        invoice.status === 'pending' && "bg-amber-100 dark:bg-amber-900/30",
                        invoice.status === 'rejected' && "bg-red-100 dark:bg-red-900/30"
                      )}>
                        {invoice.status === 'paid' ? (
                          <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                        ) : invoice.status === 'rejected' ? (
                          <XCircle className="h-6 w-6 text-red-600" />
                        ) : (
                          <Clock className="h-6 w-6 text-amber-600" />
                        )}
                      </div>
                      <div>
                        <p className="font-semibold">{invoice.invoice_number}</p>
                        <p className="text-sm text-muted-foreground">
                          {format(new Date(invoice.created_at), 'MMM d, yyyy')} • {invoice.notes?.split('\n')[0] || 'Subscription'}
                        </p>
                        {invoice.payment_reference && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Receipt: <span className="font-mono">{invoice.payment_reference}</span>
                            {invoice.payment_method && ` via ${invoice.payment_method === 'whish_transfer' ? 'Whish' : 'OMT'}`}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold">${invoice.amount}</p>
                      <InvoiceStatusBadge status={invoice.status} />
                    </div>
                  </div>
                  
                  {/* Show rejection reason if rejected */}
                  {invoice.status === 'rejected' && invoice.notes?.includes('Rejected:') && (
                    <div className="mt-3 p-3 rounded-lg bg-red-100/50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
                      <p className="text-sm text-red-700 dark:text-red-300">
                        <strong>Rejection reason:</strong> {invoice.notes.split('Rejected:')[1]?.split('\n')[0]?.trim() || 'Payment could not be verified'}
                      </p>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="mt-2"
                        onClick={() => {
                          setPaymentReference('');
                          // Allow resubmitting for rejected invoices
                        }}
                      >
                        Submit New Payment
                      </Button>
                    </div>
                  )}
                  
                  {/* Show awaiting verification */}
                  {invoice.status === 'pending' && invoice.payment_reference && (
                    <div className="mt-3 p-3 rounded-lg bg-amber-100/50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                      <p className="text-sm text-amber-700 dark:text-amber-300 flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Payment under verification - usually within 24 hours
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Plan Change Dialog */}
      <Dialog open={changePlanDialogOpen} onOpenChange={setChangePlanDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change Plan</DialogTitle>
            <DialogDescription>
              Switch from {getPlanName(subscription.plan)} to {selectedNewPlan ? getPlanName(selectedNewPlan) : ''}
            </DialogDescription>
          </DialogHeader>
          
          {selectedNewPlan && (
            <div className="space-y-4 py-4">
              <div className="flex items-center justify-between p-4 rounded-lg bg-muted">
                <div className="text-center flex-1">
                  <p className="text-sm text-muted-foreground">Current</p>
                  <p className="font-semibold">{getPlanName(subscription.plan)}</p>
                  <p className="text-lg font-bold text-muted-foreground">${getPlanPrice(subscription.plan)}/mo</p>
                </div>
                <ArrowRight className="h-5 w-5 text-muted-foreground mx-4" />
                <div className="text-center flex-1">
                  <p className="text-sm text-muted-foreground">New</p>
                  <p className="font-semibold text-primary">{getPlanName(selectedNewPlan)}</p>
                  <p className="text-lg font-bold text-primary">${getPlanPrice(selectedNewPlan)}/mo</p>
                </div>
              </div>

              <div className="p-4 rounded-lg border">
                <p className="font-medium mb-2">{getPlanName(selectedNewPlan)} includes:</p>
                <ul className="space-y-1.5">
                  {(PLANS[selectedNewPlan]?.standoutFeatures || []).map((f, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm">
                      <Check className="h-4 w-4 text-primary" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>

              {subscription.isTrial ? (
                <p className="text-sm text-muted-foreground">
                  Your plan will change immediately. Billing starts when your trial ends.
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">
                  A new invoice of ${getPlanPrice(selectedNewPlan)} will be created for your next billing cycle.
                </p>
              )}
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setChangePlanDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={confirmPlanChange} disabled={changingPlan}>
              {changingPlan && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Confirm Change
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cancel Subscription Dialog */}
      <Dialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <XCircle className="h-5 w-5" />
              Cancel Subscription
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to cancel your subscription?
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>What happens when you cancel</AlertTitle>
              <AlertDescription>
                <ul className="mt-2 space-y-1 text-sm">
                  <li>• Your store will be deactivated immediately</li>
                  <li>• Customers won't be able to access your store</li>
                  <li>• Your data will be preserved for 30 days</li>
                  <li>• You can resubscribe anytime to reactivate</li>
                </ul>
              </AlertDescription>
            </Alert>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelDialogOpen(false)}>
              Keep Subscription
            </Button>
            <Button variant="destructive" onClick={handleCancelSubscription} disabled={canceling}>
              {canceling && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Yes, Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
