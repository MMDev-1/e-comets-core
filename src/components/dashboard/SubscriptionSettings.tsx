// Admin Subscription Settings - Platform-wide configuration
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { PLANS } from '@/lib/planConfig';
import { PlanCard } from './PlanCard';
import { 
  Loader2, Save, DollarSign, Phone, AlertTriangle, Settings, 
  Check, Zap, Sparkles, Crown, Building2 
} from 'lucide-react';

interface SubscriptionSetting {
  id: string;
  setting_key: string;
  setting_value: string;
  description: string | null;
}

export function SubscriptionSettings() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState<Record<string, string>>({
    currency: 'USD',
    trial_days: '7',
    starter_price: '29',
    grow_price: '79',
    business_price: '299',
    whish_phone: '',
    omt_account: '',
    payment_instructions: '',
  });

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
    await fetchSettings();
  }

  async function fetchSettings() {
    const { data } = await supabase
      .from('subscription_settings')
      .select('*');

    if (data) {
      const settingsMap: Record<string, string> = {};
      data.forEach((s: SubscriptionSetting) => {
        settingsMap[s.setting_key] = s.setting_value;
      });
      setSettings(prev => ({ ...prev, ...settingsMap }));
    }
    setLoading(false);
  }

  async function saveAllSettings() {
    setSaving(true);
    
    try {
      // Use upsert which handles both insert and update properly
      const upsertData = Object.entries(settings).map(([key, value]) => ({
        setting_key: key,
        setting_value: value || '',
      }));

      const { error } = await supabase
        .from('subscription_settings')
        .upsert(upsertData, { 
          onConflict: 'setting_key',
          ignoreDuplicates: false 
        });

      if (error) {
        // Fallback: try individual upserts
        for (const [key, value] of Object.entries(settings)) {
          await supabase
            .from('subscription_settings')
            .upsert({ setting_key: key, setting_value: value || '' }, { onConflict: 'setting_key' });
        }
      }
      
      toast({ title: 'Settings saved successfully!' });
    } catch (err) {
      console.error('Save error:', err);
      toast({ 
        variant: 'destructive',
        title: 'Save failed', 
        description: 'Could not save settings. Please try again.' 
      });
    }
    setSaving(false);
  }

  const updateSetting = (key: string, value: string) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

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
        <p className="text-muted-foreground">You don't have admin permissions.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Settings className="h-6 w-6 text-muted-foreground" />
            Platform Settings
          </h2>
          <p className="text-muted-foreground">Configure subscription plans and payment methods</p>
        </div>
        <Button onClick={saveAllSettings} disabled={saving}>
          {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
          Save All Changes
        </Button>
      </div>

      {/* Plan Overview - Read Only */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Crown className="h-5 w-5 text-primary" />
            Subscription Plans
          </CardTitle>
          <CardDescription>
            Plan features are configured in code. Pricing can be adjusted below.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {(['starter', 'grow', 'business', 'enterprise'] as const).map((planId) => {
              const plan = PLANS[planId];
              const icons = {
                starter: <Zap className="h-5 w-5" />,
                grow: <Sparkles className="h-5 w-5" />,
                business: <Crown className="h-5 w-5" />,
                enterprise: <Building2 className="h-5 w-5" />,
              };
              
              return (
                <div key={planId} className={`p-4 rounded-lg border-2 ${plan.popular ? 'border-primary bg-primary/5' : 'border-border'}`}>
                  {plan.popular && (
                    <Badge className="mb-2">Popular</Badge>
                  )}
                  <div className="flex items-center gap-2 mb-2">
                    {icons[planId]}
                    <h4 className="font-semibold">{plan.name}</h4>
                  </div>
                  <p className="text-2xl font-bold">
                    {planId === 'enterprise' ? 'Custom' : `$${plan.price}`}
                    {planId !== 'enterprise' && <span className="text-sm font-normal text-muted-foreground">/mo</span>}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">{plan.description}</p>
                  <Separator className="my-3" />
                  <ul className="space-y-1 text-xs text-muted-foreground">
                    {(plan.standoutFeatures || []).slice(0, 3).map((f, i) => (
                      <li key={i} className="flex items-center gap-1.5">
                        <Check className="h-3 w-3 text-primary" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Pricing Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-muted-foreground" />
            Pricing Configuration
          </CardTitle>
          <CardDescription>
            Set the monthly prices for each plan. These are used for invoice generation.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>Currency</Label>
              <Input
                value={settings.currency || 'USD'}
                onChange={(e) => updateSetting('currency', e.target.value)}
                placeholder="USD"
              />
            </div>
            <div className="space-y-2">
              <Label>Starter Price</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                <Input
                  type="number"
                  value={settings.starter_price || '29'}
                  onChange={(e) => updateSetting('starter_price', e.target.value)}
                  className="pl-7"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Grow Price</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                <Input
                  type="number"
                  value={settings.grow_price || '79'}
                  onChange={(e) => updateSetting('grow_price', e.target.value)}
                  className="pl-7"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Business Price</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                <Input
                  type="number"
                  value={settings.business_price || '299'}
                  onChange={(e) => updateSetting('business_price', e.target.value)}
                  className="pl-7"
                />
              </div>
            </div>
          </div>
          
          <div className="mt-4">
            <div className="space-y-2">
              <Label>Trial Days</Label>
              <Input
                type="number"
                value={settings.trial_days || '7'}
                onChange={(e) => updateSetting('trial_days', e.target.value)}
                className="max-w-32"
              />
              <p className="text-xs text-muted-foreground">Number of days for the free trial period</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payment Methods - Whish & OMT Only */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Phone className="h-5 w-5 text-green-600" />
              Whish Transfer
            </CardTitle>
            <CardDescription>Configure Whish mobile money transfer</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label>Whish Phone Number</Label>
              <Input
                value={settings.whish_phone || ''}
                onChange={(e) => updateSetting('whish_phone', e.target.value)}
                placeholder="+961 XX XXX XXX"
              />
              <p className="text-xs text-muted-foreground">
                This number will be shown to merchants for transfers
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-blue-600" />
              OMT Transfer
            </CardTitle>
            <CardDescription>Configure OMT cash transfer service</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label>OMT Account Name</Label>
              <Input
                value={settings.omt_account || ''}
                onChange={(e) => updateSetting('omt_account', e.target.value)}
                placeholder="Account name or number"
              />
              <p className="text-xs text-muted-foreground">
                This will be shown to merchants for OMT transfers
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Additional Instructions */}
      <Card>
        <CardHeader>
          <CardTitle>Payment Instructions</CardTitle>
          <CardDescription>Additional instructions shown to merchants during payment</CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            value={settings.payment_instructions || ''}
            onChange={(e) => updateSetting('payment_instructions', e.target.value)}
            placeholder="Enter any additional payment instructions..."
            rows={4}
          />
        </CardContent>
      </Card>
    </div>
  );
}
