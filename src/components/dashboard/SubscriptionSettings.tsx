import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Save, DollarSign, Phone, AlertTriangle, Settings } from 'lucide-react';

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
  const [settings, setSettings] = useState<Record<string, string>>({});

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
      setSettings(settingsMap);
    }
    setLoading(false);
  }

  async function saveSetting(key: string, value: string) {
    const { error } = await supabase
      .from('subscription_settings')
      .update({ setting_value: value })
      .eq('setting_key', key);

    if (error) {
      console.error('Failed to save setting:', error);
      return false;
    }
    return true;
  }

  async function saveAllSettings() {
    setSaving(true);
    
    const promises = Object.entries(settings).map(([key, value]) => 
      saveSetting(key, value)
    );

    const results = await Promise.all(promises);
    
    if (results.every(r => r)) {
      toast({ title: 'Settings saved successfully!' });
    } else {
      toast({ title: 'Error', description: 'Some settings failed to save', variant: 'destructive' });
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
        <p className="text-muted-foreground">You don't have admin permissions to view this page.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Settings className="h-6 w-6 text-muted-foreground" />
            Subscription Settings
          </h2>
          <p className="text-muted-foreground">Configure subscription pricing and payment methods</p>
        </div>
        <Button onClick={saveAllSettings} disabled={saving}>
          {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
          Save All Settings
        </Button>
      </div>

      {/* Subscription Plans Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-muted-foreground" />
            Subscription Plans
          </CardTitle>
          <CardDescription>Overview of available subscription plans (7-day free trial for all plans)</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 border rounded-lg bg-muted/50">
              <h4 className="font-semibold text-lg">Starter</h4>
              <p className="text-2xl font-bold text-primary">$29<span className="text-sm font-normal text-muted-foreground">/month</span></p>
              <ul className="mt-2 text-sm text-muted-foreground space-y-1">
                <li>• 1 Store</li>
                <li>• 100 Products</li>
                <li>• Basic Themes</li>
                <li>• Email Support</li>
              </ul>
            </div>
            <div className="p-4 border-2 border-primary rounded-lg bg-primary/5">
              <div className="text-xs font-medium text-primary mb-1">POPULAR</div>
              <h4 className="font-semibold text-lg">Grow</h4>
              <p className="text-2xl font-bold text-primary">$79<span className="text-sm font-normal text-muted-foreground">/month</span></p>
              <ul className="mt-2 text-sm text-muted-foreground space-y-1">
                <li>• 3 Stores</li>
                <li>• Unlimited Products</li>
                <li>• All Themes</li>
                <li>• AI Features</li>
                <li>• Priority Support</li>
              </ul>
            </div>
            <div className="p-4 border rounded-lg bg-muted/50">
              <h4 className="font-semibold text-lg">Business</h4>
              <p className="text-2xl font-bold text-primary">$299<span className="text-sm font-normal text-muted-foreground">/month</span></p>
              <ul className="mt-2 text-sm text-muted-foreground space-y-1">
                <li>• 10 Stores</li>
                <li>• Unlimited Products</li>
                <li>• White Label</li>
                <li>• API Access</li>
                <li>• Dedicated Support</li>
              </ul>
            </div>
            <div className="p-4 border rounded-lg bg-muted/50">
              <h4 className="font-semibold text-lg">Enterprise</h4>
              <p className="text-2xl font-bold text-primary">Custom</p>
              <ul className="mt-2 text-sm text-muted-foreground space-y-1">
                <li>• Unlimited Stores</li>
                <li>• Custom Features</li>
                <li>• SLA Guarantee</li>
                <li>• Account Manager</li>
                <li>• On-premise Option</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Pricing Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-muted-foreground" />
            Default Pricing
          </CardTitle>
          <CardDescription>Set default subscription pricing for invoice generation</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Monthly Price</Label>
              <Input
                type="number"
                step="1"
                value={settings.monthly_price || ''}
                onChange={(e) => updateSetting('monthly_price', e.target.value)}
                placeholder="29"
              />
            </div>
            <div className="space-y-2">
              <Label>Currency</Label>
              <Input
                value={settings.currency || ''}
                onChange={(e) => updateSetting('currency', e.target.value)}
                placeholder="USD"
              />
            </div>
            <div className="space-y-2">
              <Label>Trial Days</Label>
              <Input
                type="number"
                value={settings.trial_days || ''}
                onChange={(e) => updateSetting('trial_days', e.target.value)}
                placeholder="7"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payment Methods */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Phone className="h-5 w-5 text-muted-foreground" />
            Whish Transfer
          </CardTitle>
          <CardDescription>Configure Whish Transfer payment details</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label>Whish Phone Number</Label>
            <Input
              value={settings.whish_phone || ''}
              onChange={(e) => updateSetting('whish_phone', e.target.value)}
              placeholder="Enter Whish phone number"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Phone className="h-5 w-5 text-muted-foreground" />
            OMT
          </CardTitle>
          <CardDescription>Configure OMT payment details</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label>OMT Account</Label>
            <Input
              value={settings.omt_account || ''}
              onChange={(e) => updateSetting('omt_account', e.target.value)}
              placeholder="Enter OMT account name or number"
            />
          </div>
        </CardContent>
      </Card>


      <Card>
        <CardHeader>
          <CardTitle>Payment Instructions</CardTitle>
          <CardDescription>Instructions shown to merchants when paying</CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            value={settings.payment_instructions || ''}
            onChange={(e) => updateSetting('payment_instructions', e.target.value)}
            placeholder="Enter payment instructions..."
            rows={4}
          />
        </CardContent>
      </Card>
    </div>
  );
}
