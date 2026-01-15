import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useStore } from '@/hooks/useStore';
import { useSubscription, getPlanName, getPlanPrice, SubscriptionPlan, getPlanFeatures } from '@/hooks/useSubscription';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { Loader2, AlertTriangle, CheckCircle2, Clock, CreditCard, FileText, Banknote, Building, Crown, Check, ArrowRight } from 'lucide-react';
import { format, differenceInDays, addMonths } from 'date-fns';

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

interface SubscriptionSettings {
  monthly_price: string;
  currency: string;
  whish_phone: string;
  omt_account: string;
  bank_name: string;
  bank_account: string;
  bank_iban: string;
  payment_instructions: string;
  trial_days: string;
  starter_price: string;
  grow_price: string;
  business_price: string;
}

const ALL_PLANS: SubscriptionPlan[] = ['starter', 'grow', 'business', 'enterprise'];

export function SubscriptionManager() {
  const { store, setStore } = useStore();
  const subscription = useSubscription(store);
  const { toast } = useToast();
  const [invoices, setInvoices] = useState<SubscriptionInvoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [submittingPayment, setSubmittingPayment] = useState(false);
  const [paymentReference, setPaymentReference] = useState('');
  const [selectedMethod, setSelectedMethod] = useState<string>('whish_transfer');
  const [changePlanDialogOpen, setChangePlanDialogOpen] = useState(false);
  const [selectedNewPlan, setSelectedNewPlan] = useState<SubscriptionPlan | null>(null);
  const [changingPlan, setChangingPlan] = useState(false);
  const [settings, setSettings] = useState<SubscriptionSettings>({
    monthly_price: '29',
    currency: 'USD',
    whish_phone: '',
    omt_account: '',
    bank_name: '',
    bank_account: '',
    bank_iban: '',
    payment_instructions: 'Please transfer the subscription amount using one of the methods below.',
    trial_days: '7',
    starter_price: '29',
    grow_price: '79',
    business_price: '299',
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  useEffect(() => {
    if (store) fetchInvoices();
  }, [store]);

  async function fetchSettings() {
    const { data } = await supabase
      .from('subscription_settings')
      .select('setting_key, setting_value');

    if (data) {
      const settingsMap: any = {};
      data.forEach((s: { setting_key: string; setting_value: string }) => {
        settingsMap[s.setting_key] = s.setting_value;
      });
      setSettings(prev => ({ ...prev, ...settingsMap }));
    }
  }

  async function fetchInvoices() {
    if (!store) return;
    
    const { data, error } = await supabase
      .from('subscription_invoices')
      .select('*')
      .eq('store_id', store.id)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setInvoices(data as SubscriptionInvoice[]);
    }
    setLoading(false);
  }

  const getPlanPriceValue = (plan: SubscriptionPlan): number => {
    switch (plan) {
      case 'starter': return parseFloat(settings.starter_price) || 29;
      case 'grow': return parseFloat(settings.grow_price) || 79;
      case 'business': return parseFloat(settings.business_price) || 299;
      case 'enterprise': return 0; // Custom pricing
      default: return 29;
    }
  };

  const currency = settings.currency || 'USD';

  const getPaymentInstructions = (amount: number) => ({
    whish_transfer: {
      label: 'Whish Transfer',
      icon: Banknote,
      instructions: settings.whish_phone 
        ? `To pay via Whish Transfer:\n1. Open your Whish app\n2. Transfer $${amount} to: ${settings.whish_phone}\n3. Save the transaction reference number\n4. Enter the reference below to confirm payment`
        : 'Whish Transfer is not configured. Please contact support.',
    },
    omt_transfer: {
      label: 'OMT Transfer',
      icon: Building,
      instructions: settings.omt_account
        ? `To pay via OMT:\n1. Visit your nearest OMT agent\n2. Send $${amount} to: ${settings.omt_account}\n3. Keep your receipt with the transaction number\n4. Enter the reference below to confirm payment`
        : 'OMT Transfer is not configured. Please contact support.',
    },
    bank_transfer: {
      label: 'Bank Transfer',
      icon: CreditCard,
      instructions: settings.bank_name
        ? `Bank Transfer Details:\nBank: ${settings.bank_name}\nAccount: ${settings.bank_account}\nIBAN: ${settings.bank_iban}\nAmount: $${amount}\nReference: Your store name`
        : 'Bank Transfer is not configured. Please contact support.',
    },
  });

  const getSubscriptionStatus = () => {
    if (!store) return { status: 'unknown', daysLeft: 0, color: 'secondary' };

    const trialEnds = store.trial_ends_at ? new Date(store.trial_ends_at) : null;
    const subscriptionStatus = store.subscription_status;

    if (subscriptionStatus === 'active') {
      return { status: 'Active', daysLeft: null, color: 'default' as const };
    }

    if (subscriptionStatus === 'trial' && trialEnds) {
      const daysLeft = differenceInDays(trialEnds, new Date());
      if (daysLeft > 7) {
        return { status: 'Trial', daysLeft, color: 'secondary' as const };
      } else if (daysLeft > 0) {
        return { status: 'Trial Ending', daysLeft, color: 'warning' as const };
      } else {
        return { status: 'Trial Expired', daysLeft: 0, color: 'destructive' as const };
      }
    }

    if (subscriptionStatus === 'past_due') {
      return { status: 'Past Due', daysLeft: null, color: 'destructive' as const };
    }

    if (subscriptionStatus === 'canceled') {
      return { status: 'Canceled', daysLeft: null, color: 'destructive' as const };
    }

    if (subscriptionStatus === 'paused') {
      return { status: 'Paused', daysLeft: null, color: 'warning' as const };
    }

    return { status: 'Unknown', daysLeft: null, color: 'secondary' as const };
  };

  const subscriptionInfo = getSubscriptionStatus();
  const hasPendingInvoice = invoices.some(inv => inv.status === 'pending');
  const pendingInvoice = invoices.find(inv => inv.status === 'pending');

  async function handleChangePlan(newPlan: SubscriptionPlan) {
    if (!store || newPlan === subscription.plan) return;
    
    setSelectedNewPlan(newPlan);
    setChangePlanDialogOpen(true);
  }

  async function confirmPlanChange() {
    if (!store || !selectedNewPlan) return;
    
    setChangingPlan(true);
    
    try {
      // Update the store's subscription plan
      const { error } = await supabase
        .from('stores')
        .update({ subscription_plan: selectedNewPlan })
        .eq('id', store.id);

      if (error) throw error;

      // Update local state
      setStore({ ...store, subscription_plan: selectedNewPlan } as any);
      
      toast({ 
        title: 'Plan Updated!', 
        description: `Your subscription has been changed to ${getPlanName(selectedNewPlan)}.` 
      });
      
      setChangePlanDialogOpen(false);
      setSelectedNewPlan(null);
      
      // Create a new invoice for the plan change if needed
      if (store.subscription_status === 'active') {
        await createInvoiceForPlan(selectedNewPlan);
      }
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
    
    setChangingPlan(false);
  }

  async function createInvoiceForPlan(plan: SubscriptionPlan) {
    if (!store) return;

    const amount = getPlanPriceValue(plan);
    if (amount === 0) return; // Enterprise is custom

    const now = new Date();
    const invoiceNumber = `INV-${store.slug.toUpperCase()}-${format(now, 'yyyyMMdd')}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;

    await supabase
      .from('subscription_invoices')
      .insert({
        store_id: store.id,
        invoice_number: invoiceNumber,
        amount: amount,
        currency: currency,
        status: 'pending',
        period_start: now.toISOString(),
        period_end: addMonths(now, 1).toISOString(),
        due_date: addMonths(now, 1).toISOString(),
        notes: `Plan change to ${getPlanName(plan)}`,
      });

    fetchInvoices();
  }

  async function handleSubmitPayment() {
    if (!paymentReference.trim() || !pendingInvoice) {
      toast({ title: 'Error', description: 'Please enter a payment reference', variant: 'destructive' });
      return;
    }

    setSubmittingPayment(true);

    const { error } = await supabase
      .from('subscription_invoices')
      .update({
        payment_method: selectedMethod,
        payment_reference: paymentReference.trim(),
        notes: `Payment submitted on ${format(new Date(), 'PPpp')}. Awaiting verification.`,
      })
      .eq('id', pendingInvoice.id);

    if (error) {
      toast({ title: 'Error', description: 'Failed to submit payment', variant: 'destructive' });
    } else {
      toast({ 
        title: 'Payment Submitted!', 
        description: 'We will verify your payment and activate your subscription within 24 hours.' 
      });
      setPaymentReference('');
      fetchInvoices();
    }

    setSubmittingPayment(false);
  }

  async function createInvoice() {
    if (!store) return;

    const amount = getPlanPriceValue(subscription.plan);
    const now = new Date();
    const invoiceNumber = `INV-${store.slug.toUpperCase()}-${format(now, 'yyyyMMdd')}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;

    const { error } = await supabase
      .from('subscription_invoices')
      .insert({
        store_id: store.id,
        invoice_number: invoiceNumber,
        amount: amount,
        currency: currency,
        status: 'pending',
        period_start: now.toISOString(),
        period_end: addMonths(now, 1).toISOString(),
        due_date: addMonths(now, 1).toISOString(),
      });

    if (error) {
      toast({ title: 'Error', description: 'Failed to create invoice', variant: 'destructive' });
    } else {
      toast({ title: 'Invoice created!' });
      fetchInvoices();
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return <Badge className="bg-green-500">Paid</Badge>;
      case 'pending':
        return <Badge variant="outline" className="border-amber-500 text-amber-600">Pending</Badge>;
      case 'overdue':
        return <Badge variant="destructive">Overdue</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const PAYMENT_INSTRUCTIONS = getPaymentInstructions(pendingInvoice?.amount || getPlanPriceValue(subscription.plan));

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Subscription</h2>
        <p className="text-muted-foreground">Manage your store subscription and billing</p>
      </div>

      {/* Subscription Status Alert */}
      {(subscriptionInfo.status === 'Trial Ending' || subscriptionInfo.status === 'Trial Expired' || subscriptionInfo.status === 'Past Due') && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>
            {subscriptionInfo.status === 'Trial Ending' && `Your trial ends in ${subscriptionInfo.daysLeft} days`}
            {subscriptionInfo.status === 'Trial Expired' && 'Your trial has expired'}
            {subscriptionInfo.status === 'Past Due' && 'Your subscription payment is overdue'}
          </AlertTitle>
          <AlertDescription>
            {subscriptionInfo.status === 'Trial Ending' && 'Subscribe now to keep your store active.'}
            {subscriptionInfo.status === 'Trial Expired' && 'Your store is currently inactive. Subscribe to reactivate.'}
            {subscriptionInfo.status === 'Past Due' && 'Please complete your payment to keep your store active.'}
          </AlertDescription>
        </Alert>
      )}

      {/* Available Plans */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Crown className="h-5 w-5 text-primary" />
            Subscription Plans
          </CardTitle>
          <CardDescription>Choose the plan that fits your business. Click to switch plans.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {ALL_PLANS.map((planId) => {
              const isCurrentPlan = subscription.plan === planId;
              const planPrice = getPlanPriceValue(planId);
              return (
                <div 
                  key={planId}
                  onClick={() => !isCurrentPlan && planId !== 'enterprise' && handleChangePlan(planId)}
                  className={`p-4 rounded-lg border-2 transition-all cursor-pointer ${
                    isCurrentPlan 
                      ? 'border-primary bg-primary/5 cursor-default' 
                      : 'border-border hover:border-primary/50 hover:bg-muted/50'
                  }`}
                >
                  {isCurrentPlan && (
                    <Badge className="mb-2">Current Plan</Badge>
                  )}
                  <h4 className="font-semibold text-lg">{getPlanName(planId)}</h4>
                  <p className="text-2xl font-bold text-primary">
                    {planId === 'enterprise' ? 'Custom' : `$${planPrice}/mo`}
                  </p>
                  <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                    {getPlanFeatures(planId).slice(0, 4).map((f, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <Check className="h-3 w-3 text-primary" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  {!isCurrentPlan && planId !== 'enterprise' && (
                    <Button variant="outline" size="sm" className="w-full mt-3">
                      Switch to {getPlanName(planId)}
                    </Button>
                  )}
                  {planId === 'enterprise' && !isCurrentPlan && (
                    <Button variant="outline" size="sm" className="w-full mt-3">
                      Contact Sales
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Current Plan */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Current Status
              </CardTitle>
              <CardDescription>Your subscription status and payment</CardDescription>
            </div>
            <Badge variant={subscriptionInfo.color as any} className="text-sm">
              {subscriptionInfo.status}
              {subscriptionInfo.daysLeft !== null && ` (${subscriptionInfo.daysLeft} days left)`}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
            <div>
              <h4 className="font-semibold">{getPlanName(subscription.plan)} Plan</h4>
              <p className="text-sm text-muted-foreground">
                {subscription.isTrial ? '7-day free trial' : subscription.isActive ? 'Active subscription' : 'Inactive'}
              </p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold">${getPlanPriceValue(subscription.plan)}/mo</p>
            </div>
          </div>

          {store?.trial_ends_at && store.subscription_status === 'trial' && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              Trial ends: {format(new Date(store.trial_ends_at), 'PPP')}
            </div>
          )}

          {!hasPendingInvoice && store?.subscription_status !== 'active' && (
            <Button onClick={createInvoice} className="w-full">
              Subscribe Now - ${getPlanPriceValue(subscription.plan)}/mo
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Payment Section */}
      {pendingInvoice && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Banknote className="h-5 w-5" />
              Complete Payment
            </CardTitle>
            <CardDescription>
              Invoice #{pendingInvoice.invoice_number} - ${pendingInvoice.amount} {pendingInvoice.currency}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Payment Method Selection */}
            <div className="space-y-3">
              <label className="text-sm font-medium">Select Payment Method</label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {Object.entries(PAYMENT_INSTRUCTIONS).map(([key, method]) => {
                  const Icon = method.icon;
                  return (
                    <button
                      key={key}
                      onClick={() => setSelectedMethod(key)}
                      className={`p-4 rounded-lg border-2 transition-all text-left ${
                        selectedMethod === key 
                          ? 'border-primary bg-primary/5' 
                          : 'border-border hover:border-primary/50'
                      }`}
                    >
                      <Icon className="h-6 w-6 mb-2 text-primary" />
                      <p className="font-medium">{method.label}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Payment Instructions */}
            <div className="p-4 bg-muted rounded-lg">
              <h4 className="font-medium mb-2">Payment Instructions</h4>
              <pre className="text-sm text-muted-foreground whitespace-pre-wrap font-sans">
                {PAYMENT_INSTRUCTIONS[selectedMethod as keyof typeof PAYMENT_INSTRUCTIONS].instructions}
              </pre>
            </div>

            {/* Reference Input */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Payment Reference Number</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={paymentReference}
                  onChange={(e) => setPaymentReference(e.target.value)}
                  placeholder="Enter your transaction reference"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                />
                <Button onClick={handleSubmitPayment} disabled={submittingPayment || !paymentReference.trim()}>
                  {submittingPayment && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  Submit Payment
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                After submitting, we'll verify your payment within 24 hours and activate your subscription.
              </p>
            </div>

            {pendingInvoice.payment_reference && (
              <Alert>
                <CheckCircle2 className="h-4 w-4" />
                <AlertTitle>Payment Submitted</AlertTitle>
                <AlertDescription>
                  Reference: {pendingInvoice.payment_reference} - Awaiting verification
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      )}

      {/* Invoice History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Invoice History
          </CardTitle>
        </CardHeader>
        <CardContent>
          {invoices.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No invoices yet</p>
          ) : (
            <div className="space-y-3">
              {invoices.map((invoice) => (
                <div key={invoice.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div>
                    <p className="font-medium">{invoice.invoice_number}</p>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(invoice.created_at), 'PPP')}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="font-semibold">${invoice.amount}</p>
                    {getStatusBadge(invoice.status)}
                  </div>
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
            <DialogTitle>Change Subscription Plan</DialogTitle>
            <DialogDescription>
              You are about to change from {getPlanName(subscription.plan)} to {selectedNewPlan ? getPlanName(selectedNewPlan) : ''}.
            </DialogDescription>
          </DialogHeader>
          
          {selectedNewPlan && (
            <div className="space-y-4 py-4">
              <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                <div>
                  <p className="text-sm text-muted-foreground">Current Plan</p>
                  <p className="font-semibold">{getPlanName(subscription.plan)}</p>
                </div>
                <ArrowRight className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">New Plan</p>
                  <p className="font-semibold text-primary">{getPlanName(selectedNewPlan)}</p>
                </div>
              </div>
              
              <div className="p-4 border rounded-lg">
                <p className="font-medium mb-2">New Plan Features:</p>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  {getPlanFeatures(selectedNewPlan).map((f, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <Check className="h-3 w-3 text-primary" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
              
              <p className="text-sm text-muted-foreground">
                Your new billing amount will be ${getPlanPriceValue(selectedNewPlan)}/month.
              </p>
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
    </div>
  );
}
