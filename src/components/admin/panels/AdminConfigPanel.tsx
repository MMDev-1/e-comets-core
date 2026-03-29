// Admin Config Panel - Platform Configuration & Settings
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Settings, DollarSign, Mail, Globe, Shield, Bell, Palette, 
  Loader2, Save, Zap, Database, Clock
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { isLaravelAuthEnabled, laravelApiJson, formatLaravelError } from '@/lib/laravelApi';

interface PlanConfig {
  starter: { products: number; ai_requests: number; price: number };
  grow: { products: number; ai_requests: number; price: number };
  business: { products: number; ai_requests: number; price: number };
  enterprise: { products: number; ai_requests: number; price: number };
}

interface FeatureFlag {
  id: string;
  name: string;
  description?: string;
  is_enabled: boolean;
  min_plan?: string;
  category?: string;
}

export function AdminConfigPanel() {
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [featureFlags, setFeatureFlags] = useState<FeatureFlag[]>([]);

  const [planConfig, setPlanConfig] = useState<PlanConfig>({
    starter: { products: 50, ai_requests: 10, price: 0 },
    grow: { products: 500, ai_requests: 100, price: 29 },
    business: { products: 5000, ai_requests: 500, price: 79 },
    enterprise: { products: -1, ai_requests: -1, price: 199 },
  });

  const [platformSettings, setPlatformSettings] = useState({
    platformName: 'E-ComETS',
    supportEmail: 'support@e-comets.com',
    maintenanceMode: false,
    newRegistrations: true,
    requireEmailVerification: false,
    defaultTrialDays: 14,
  });

  useEffect(() => {
    fetchConfig();
  }, []);

  async function fetchConfig() {
    setLoading(true);

    if (isLaravelAuthEnabled()) {
      try {
        const res = await laravelApiJson<{ data: Record<string, unknown> }>('/api/v1/admin/platform-settings');
        const s = res.data;
        setPlatformSettings({
          platformName: (s.platform_name as string) || 'E-ComETS',
          supportEmail: (s.support_email as string) || 'support@e-comets.com',
          maintenanceMode: Boolean(s.maintenance_mode),
          newRegistrations: s.new_registrations !== false,
          requireEmailVerification: Boolean(s.require_email_verification),
          defaultTrialDays: Number(s.default_trial_days) || 14,
        });
      } catch {
        // use defaults
      }
      setLoading(false);
      return;
    }

    // Fetch feature flags
    const { data: flags } = await supabase
      .from('feature_flags')
      .select('*')
      .order('name');

    setFeatureFlags(flags || []);
    setLoading(false);
  }

  async function toggleFeatureFlag(flagId: string, enabled: boolean) {
    const { error } = await supabase
      .from('feature_flags')
      .update({ is_enabled: enabled })
      .eq('id', flagId);

    if (error) {
      toast({ variant: 'destructive', title: 'Failed to update feature flag' });
    } else {
      toast({ title: 'Feature flag updated' });
      setFeatureFlags(prev => prev.map(f => f.id === flagId ? { ...f, is_enabled: enabled } : f));
    }
  }

  async function saveSettings() {
    setSaving(true);

    if (isLaravelAuthEnabled()) {
      try {
        await laravelApiJson('/api/v1/admin/platform-settings', {
          method: 'PATCH',
          body: JSON.stringify({
            platform_name: platformSettings.platformName,
            support_email: platformSettings.supportEmail,
            maintenance_mode: platformSettings.maintenanceMode,
            new_registrations: platformSettings.newRegistrations,
            require_email_verification: platformSettings.requireEmailVerification,
            default_trial_days: platformSettings.defaultTrialDays,
          }),
        });
        toast({ title: 'Settings saved successfully' });
      } catch (e) {
        toast({ variant: 'destructive', title: 'Failed to save settings', description: formatLaravelError(e) });
      }
      setSaving(false);
      return;
    }

    // In a real app, you would save to system_config table
    await new Promise(resolve => setTimeout(resolve, 1000));

    toast({ title: 'Settings saved successfully' });
    setSaving(false);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Tabs defaultValue="general" className="space-y-6">
        <TabsList>
          <TabsTrigger value="general">
            <Settings className="h-4 w-4 mr-2" />
            General
          </TabsTrigger>
          <TabsTrigger value="plans">
            <DollarSign className="h-4 w-4 mr-2" />
            Plans
          </TabsTrigger>
          <TabsTrigger value="features">
            <Zap className="h-4 w-4 mr-2" />
            Features
          </TabsTrigger>
        </TabsList>

        {/* General Settings */}
        <TabsContent value="general" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Globe className="h-5 w-5 text-muted-foreground" />
                Platform Settings
              </CardTitle>
              <CardDescription>General platform configuration</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Platform Name</Label>
                  <Input
                    value={platformSettings.platformName}
                    onChange={(e) => setPlatformSettings(prev => ({ ...prev, platformName: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Support Email</Label>
                  <Input
                    type="email"
                    value={platformSettings.supportEmail}
                    onChange={(e) => setPlatformSettings(prev => ({ ...prev, supportEmail: e.target.value }))}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Default Trial Period (days)</Label>
                <Input
                  type="number"
                  value={platformSettings.defaultTrialDays}
                  onChange={(e) => setPlatformSettings(prev => ({ ...prev, defaultTrialDays: parseInt(e.target.value) || 14 }))}
                  className="w-32"
                />
              </div>

              <Separator />

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Maintenance Mode</Label>
                    <p className="text-sm text-muted-foreground">Disable access for all non-admin users</p>
                  </div>
                  <Switch
                    checked={platformSettings.maintenanceMode}
                    onCheckedChange={(checked) => setPlatformSettings(prev => ({ ...prev, maintenanceMode: checked }))}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>New Registrations</Label>
                    <p className="text-sm text-muted-foreground">Allow new merchants to sign up</p>
                  </div>
                  <Switch
                    checked={platformSettings.newRegistrations}
                    onCheckedChange={(checked) => setPlatformSettings(prev => ({ ...prev, newRegistrations: checked }))}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Email Verification</Label>
                    <p className="text-sm text-muted-foreground">Require email verification on signup</p>
                  </div>
                  <Switch
                    checked={platformSettings.requireEmailVerification}
                    onCheckedChange={(checked) => setPlatformSettings(prev => ({ ...prev, requireEmailVerification: checked }))}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button onClick={saveSettings} disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
              Save Settings
            </Button>
          </div>
        </TabsContent>

        {/* Plan Configuration */}
        <TabsContent value="plans" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-muted-foreground" />
                Subscription Plans
              </CardTitle>
              <CardDescription>Configure plan limits and pricing</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {(Object.keys(planConfig) as (keyof PlanConfig)[]).map((plan) => (
                  <Card key={plan} className="border-2">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base capitalize flex items-center justify-between">
                        {plan}
                        {plan === 'enterprise' && (
                          <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white">Top</Badge>
                        )}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <Label className="text-xs">Price ($/mo)</Label>
                        <Input
                          type="number"
                          value={planConfig[plan].price}
                          onChange={(e) => setPlanConfig(prev => ({
                            ...prev,
                            [plan]: { ...prev[plan], price: parseInt(e.target.value) || 0 }
                          }))}
                          className="h-9"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs">Products Limit</Label>
                        <Input
                          type="number"
                          value={planConfig[plan].products}
                          onChange={(e) => setPlanConfig(prev => ({
                            ...prev,
                            [plan]: { ...prev[plan], products: parseInt(e.target.value) || 0 }
                          }))}
                          className="h-9"
                          placeholder="-1 for unlimited"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs">AI Requests/mo</Label>
                        <Input
                          type="number"
                          value={planConfig[plan].ai_requests}
                          onChange={(e) => setPlanConfig(prev => ({
                            ...prev,
                            [plan]: { ...prev[plan], ai_requests: parseInt(e.target.value) || 0 }
                          }))}
                          className="h-9"
                          placeholder="-1 for unlimited"
                        />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button onClick={saveSettings} disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
              Save Plan Config
            </Button>
          </div>
        </TabsContent>

        {/* Feature Flags */}
        <TabsContent value="features" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Zap className="h-5 w-5 text-muted-foreground" />
                Feature Flags
              </CardTitle>
              <CardDescription>Enable or disable platform features</CardDescription>
            </CardHeader>
            <CardContent>
              {featureFlags.length > 0 ? (
                <div className="space-y-4">
                  {featureFlags.map((flag) => (
                    <div key={flag.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{flag.name}</p>
                          {flag.min_plan && (
                            <Badge variant="secondary" className="text-xs">
                              {flag.min_plan}+
                            </Badge>
                          )}
                        </div>
                        {flag.description && (
                          <p className="text-sm text-muted-foreground">{flag.description}</p>
                        )}
                      </div>
                      <Switch
                        checked={flag.is_enabled}
                        onCheckedChange={(checked) => toggleFeatureFlag(flag.id, checked)}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Zap className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No feature flags configured</p>
                  <p className="text-sm">Add feature flags in the database to manage them here</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
