import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useStore } from '@/hooks/useStore';
import { useSubscription, getPlanName } from '@/hooks/useSubscription';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { UpgradePrompt } from '@/components/dashboard/UpgradePrompt';
import {
  Webhook,
  Plus,
  Trash2,
  Edit,
  Play,
  CheckCircle2,
  XCircle,
  Clock,
  ExternalLink,
  Copy,
  AlertCircle,
  RefreshCw,
  Zap,
  Globe,
  ShoppingCart,
  Package,
  Users,
  CreditCard,
  Truck,
  Eye,
  EyeOff,
  Send,
  Settings,
  Code,
  FileJson,
  History,
  Activity
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';

interface WebhookConfig {
  id: string;
  name: string;
  url: string;
  events: string[];
  isActive: boolean;
  secret?: string;
  headers?: Record<string, string>;
  createdAt: string;
  lastTriggered?: string;
  successCount: number;
  failureCount: number;
}

interface WebhookLog {
  id: string;
  webhookId: string;
  event: string;
  status: 'success' | 'failed' | 'pending';
  responseCode?: number;
  timestamp: string;
  payload?: any;
  error?: string;
}

const eventTypes = [
  { id: 'order.created', label: 'Order Created', icon: ShoppingCart, description: 'When a new order is placed' },
  { id: 'order.updated', label: 'Order Updated', icon: ShoppingCart, description: 'When an order status changes' },
  { id: 'order.shipped', label: 'Order Shipped', icon: Truck, description: 'When an order is marked as shipped' },
  { id: 'order.delivered', label: 'Order Delivered', icon: CheckCircle2, description: 'When an order is delivered' },
  { id: 'order.canceled', label: 'Order Canceled', icon: XCircle, description: 'When an order is canceled' },
  { id: 'product.created', label: 'Product Created', icon: Package, description: 'When a new product is added' },
  { id: 'product.updated', label: 'Product Updated', icon: Package, description: 'When a product is modified' },
  { id: 'product.deleted', label: 'Product Deleted', icon: Package, description: 'When a product is removed' },
  { id: 'customer.created', label: 'Customer Signed Up', icon: Users, description: 'When a new customer registers' },
  { id: 'payment.received', label: 'Payment Received', icon: CreditCard, description: 'When payment is confirmed' },
  { id: 'inventory.low', label: 'Low Stock Alert', icon: AlertCircle, description: 'When stock falls below threshold' },
];

const zapierTemplates = [
  { 
    name: 'Send Slack notification on new order', 
    events: ['order.created'],
    description: 'Get notified in Slack when orders come in'
  },
  { 
    name: 'Add customer to Mailchimp', 
    events: ['customer.created'],
    description: 'Automatically add new customers to your mailing list'
  },
  { 
    name: 'Create Trello card for order fulfillment', 
    events: ['order.created'],
    description: 'Track order fulfillment with Trello cards'
  },
  { 
    name: 'Update Google Sheets on order', 
    events: ['order.created', 'order.updated'],
    description: 'Keep a spreadsheet of all orders'
  },
];

export function WebhookIntegrations() {
  const { store } = useStore();
  const subscription = useSubscription(store);
  const { toast } = useToast();
  
  const [webhooks, setWebhooks] = useState<WebhookConfig[]>([]);
  const [webhookLogs, setWebhookLogs] = useState<WebhookLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingWebhook, setEditingWebhook] = useState<WebhookConfig | null>(null);
  const [testingWebhook, setTestingWebhook] = useState<string | null>(null);
  const [showSecret, setShowSecret] = useState<Record<string, boolean>>({});

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    url: '',
    events: [] as string[],
    secret: '',
    headers: ''
  });

  const canUseWebhooks = subscription.plan !== 'starter';

  useEffect(() => {
    if (store?.id) {
      loadWebhooks();
    }
  }, [store?.id]);

  const loadWebhooks = async () => {
    if (!store?.id) return;
    setLoading(true);
    
    try {
      // Load from store settings
      const { data: storeData } = await supabase
        .from('stores')
        .select('settings')
        .eq('id', store.id)
        .single();

      const settings = (storeData?.settings as Record<string, any>) || {};
      const savedWebhooks = settings.webhooks || [];
      const savedLogs = settings.webhookLogs || [];
      
      setWebhooks(savedWebhooks);
      setWebhookLogs(savedLogs);
    } catch (error) {
      console.error('Error loading webhooks:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveWebhooks = async (newWebhooks: WebhookConfig[], newLogs?: WebhookLog[]) => {
    if (!store?.id) return;

    try {
      const { data: storeData } = await supabase
        .from('stores')
        .select('settings')
        .eq('id', store.id)
        .single();

      const currentSettings = (storeData?.settings as Record<string, any>) || {};
      
      // Convert to JSON-compatible format
      const webhooksJson = JSON.parse(JSON.stringify(newWebhooks));
      const logsJson = JSON.parse(JSON.stringify(newLogs || webhookLogs));
      
      await supabase
        .from('stores')
        .update({
          settings: {
            ...currentSettings,
            webhooks: webhooksJson,
            webhookLogs: logsJson,
          }
        })
        .eq('id', store.id);

      setWebhooks(newWebhooks);
      if (newLogs) setWebhookLogs(newLogs);
    } catch (error) {
      console.error('Error saving webhooks:', error);
      throw error;
    }
  };

  const handleCreateWebhook = async () => {
    if (!formData.name || !formData.url || formData.events.length === 0) {
      toast({
        title: 'Missing fields',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      });
      return;
    }

    try {
      let headers: Record<string, string> = {};
      if (formData.headers) {
        try {
          headers = JSON.parse(formData.headers);
        } catch {
          toast({
            title: 'Invalid headers',
            description: 'Headers must be valid JSON',
            variant: 'destructive',
          });
          return;
        }
      }

      const newWebhook: WebhookConfig = {
        id: editingWebhook?.id || crypto.randomUUID(),
        name: formData.name,
        url: formData.url,
        events: formData.events,
        isActive: true,
        secret: formData.secret || undefined,
        headers: Object.keys(headers).length > 0 ? headers : undefined,
        createdAt: editingWebhook?.createdAt || new Date().toISOString(),
        successCount: editingWebhook?.successCount || 0,
        failureCount: editingWebhook?.failureCount || 0,
      };

      const updatedWebhooks = editingWebhook
        ? webhooks.map(w => w.id === editingWebhook.id ? newWebhook : w)
        : [...webhooks, newWebhook];

      await saveWebhooks(updatedWebhooks);

      toast({
        title: editingWebhook ? 'Webhook updated' : 'Webhook created',
        description: `${formData.name} has been ${editingWebhook ? 'updated' : 'created'} successfully`,
      });

      setIsDialogOpen(false);
      setEditingWebhook(null);
      setFormData({ name: '', url: '', events: [], secret: '', headers: '' });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to save webhook',
        variant: 'destructive',
      });
    }
  };

  const handleDeleteWebhook = async (id: string) => {
    try {
      const updatedWebhooks = webhooks.filter(w => w.id !== id);
      await saveWebhooks(updatedWebhooks);
      toast({ title: 'Webhook deleted' });
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to delete webhook', variant: 'destructive' });
    }
  };

  const handleToggleWebhook = async (id: string, isActive: boolean) => {
    const updatedWebhooks = webhooks.map(w => 
      w.id === id ? { ...w, isActive } : w
    );
    await saveWebhooks(updatedWebhooks);
  };

  const handleTestWebhook = async (webhook: WebhookConfig) => {
    setTestingWebhook(webhook.id);
    
    try {
      const testPayload = {
        event: 'test',
        timestamp: new Date().toISOString(),
        store_id: store?.id,
        data: {
          message: 'This is a test webhook from your store',
        },
      };

      const response = await fetch(webhook.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(webhook.headers || {}),
        },
        mode: 'no-cors',
        body: JSON.stringify(testPayload),
      });

      // Log the test
      const newLog: WebhookLog = {
        id: crypto.randomUUID(),
        webhookId: webhook.id,
        event: 'test',
        status: 'success',
        timestamp: new Date().toISOString(),
        payload: testPayload,
      };

      const updatedLogs = [newLog, ...webhookLogs].slice(0, 100);
      const updatedWebhooks = webhooks.map(w => 
        w.id === webhook.id 
          ? { ...w, lastTriggered: new Date().toISOString(), successCount: w.successCount + 1 }
          : w
      );

      await saveWebhooks(updatedWebhooks, updatedLogs);

      toast({
        title: 'Test sent',
        description: 'Webhook test was sent. Check your endpoint to verify.',
      });
    } catch (error) {
      toast({
        title: 'Test failed',
        description: 'Could not send test webhook',
        variant: 'destructive',
      });
    } finally {
      setTestingWebhook(null);
    }
  };

  const openEditDialog = (webhook: WebhookConfig) => {
    setEditingWebhook(webhook);
    setFormData({
      name: webhook.name,
      url: webhook.url,
      events: webhook.events,
      secret: webhook.secret || '',
      headers: webhook.headers ? JSON.stringify(webhook.headers, null, 2) : '',
    });
    setIsDialogOpen(true);
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: 'Copied to clipboard' });
  };

  if (!canUseWebhooks) {
    return (
      <UpgradePrompt
        feature="Webhook Integrations"
        currentPlan={subscription.plan}
        requiredPlan="grow"
      />
    );
  }

  const stats = {
    total: webhooks.length,
    active: webhooks.filter(w => w.isActive).length,
    totalSuccess: webhooks.reduce((acc, w) => acc + w.successCount, 0),
    totalFailures: webhooks.reduce((acc, w) => acc + w.failureCount, 0),
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-muted/30 border-0">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Webhook className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.total}</p>
                <p className="text-xs text-muted-foreground">Total Webhooks</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-muted/30 border-0">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.active}</p>
                <p className="text-xs text-muted-foreground">Active</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-muted/30 border-0">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                <Send className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.totalSuccess}</p>
                <p className="text-xs text-muted-foreground">Successful Calls</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-muted/30 border-0">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                <XCircle className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.totalFailures}</p>
                <p className="text-xs text-muted-foreground">Failed Calls</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="webhooks" className="space-y-4">
        <TabsList>
          <TabsTrigger value="webhooks" className="gap-2">
            <Webhook className="h-4 w-4" />
            Webhooks
          </TabsTrigger>
          <TabsTrigger value="templates" className="gap-2">
            <Zap className="h-4 w-4" />
            Templates
          </TabsTrigger>
          <TabsTrigger value="logs" className="gap-2">
            <History className="h-4 w-4" />
            Logs
          </TabsTrigger>
        </TabsList>

        <TabsContent value="webhooks" className="space-y-4">
          <Card>
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Webhook className="h-5 w-5 text-muted-foreground" />
                    Webhook Endpoints
                  </CardTitle>
                  <CardDescription>Configure webhook endpoints to receive store events</CardDescription>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={(open) => {
                  setIsDialogOpen(open);
                  if (!open) {
                    setEditingWebhook(null);
                    setFormData({ name: '', url: '', events: [], secret: '', headers: '' });
                  }
                }}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Webhook
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>{editingWebhook ? 'Edit Webhook' : 'Create Webhook'}</DialogTitle>
                      <DialogDescription>
                        Configure a webhook endpoint to receive store events
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label>Name *</Label>
                        <Input
                          placeholder="My Webhook"
                          value={formData.name}
                          onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Endpoint URL *</Label>
                        <Input
                          placeholder="https://hooks.zapier.com/..."
                          value={formData.url}
                          onChange={(e) => setFormData(prev => ({ ...prev, url: e.target.value }))}
                        />
                        <p className="text-xs text-muted-foreground">
                          Enter your Zapier webhook URL or custom endpoint
                        </p>
                      </div>
                      <div className="space-y-2">
                        <Label>Events to Subscribe *</Label>
                        <ScrollArea className="h-48 border rounded-md p-3">
                          <div className="space-y-2">
                            {eventTypes.map((event) => {
                              const Icon = event.icon;
                              const isSelected = formData.events.includes(event.id);
                              return (
                                <div
                                  key={event.id}
                                  className={`flex items-center gap-3 p-2 rounded-md cursor-pointer transition-colors ${
                                    isSelected ? 'bg-primary/10 border border-primary/30' : 'hover:bg-muted'
                                  }`}
                                  onClick={() => {
                                    setFormData(prev => ({
                                      ...prev,
                                      events: isSelected
                                        ? prev.events.filter(e => e !== event.id)
                                        : [...prev.events, event.id]
                                    }));
                                  }}
                                >
                                  <div className={`h-8 w-8 rounded-md flex items-center justify-center ${
                                    isSelected ? 'bg-primary text-primary-foreground' : 'bg-muted'
                                  }`}>
                                    <Icon className="h-4 w-4" />
                                  </div>
                                  <div className="flex-1">
                                    <p className="text-sm font-medium">{event.label}</p>
                                    <p className="text-xs text-muted-foreground">{event.description}</p>
                                  </div>
                                  {isSelected && <CheckCircle2 className="h-4 w-4 text-primary" />}
                                </div>
                              );
                            })}
                          </div>
                        </ScrollArea>
                      </div>
                      <div className="space-y-2">
                        <Label>Secret (Optional)</Label>
                        <Input
                          type="password"
                          placeholder="Enter a secret for signature verification"
                          value={formData.secret}
                          onChange={(e) => setFormData(prev => ({ ...prev, secret: e.target.value }))}
                        />
                        <p className="text-xs text-muted-foreground">
                          Used to sign webhook payloads for security
                        </p>
                      </div>
                      <div className="space-y-2">
                        <Label>Custom Headers (Optional)</Label>
                        <Textarea
                          placeholder='{"Authorization": "Bearer token"}'
                          value={formData.headers}
                          onChange={(e) => setFormData(prev => ({ ...prev, headers: e.target.value }))}
                          className="font-mono text-sm"
                          rows={3}
                        />
                        <p className="text-xs text-muted-foreground">
                          JSON object with custom headers to include
                        </p>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button onClick={handleCreateWebhook}>
                        {editingWebhook ? 'Update' : 'Create'} Webhook
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              {webhooks.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed rounded-lg">
                  <Webhook className="h-12 w-12 mx-auto text-muted-foreground/40 mb-4" />
                  <p className="font-medium mb-1">No webhooks configured</p>
                  <p className="text-sm text-muted-foreground mb-4">
                    Add a webhook to start receiving store events
                  </p>
                  <Button onClick={() => setIsDialogOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Create First Webhook
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {webhooks.map((webhook) => (
                    <div
                      key={webhook.id}
                      className="flex items-center gap-4 p-4 border rounded-lg hover:bg-muted/30 transition-colors"
                    >
                      <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${
                        webhook.isActive ? 'bg-emerald-100 dark:bg-emerald-900/30' : 'bg-muted'
                      }`}>
                        <Webhook className={`h-5 w-5 ${webhook.isActive ? 'text-emerald-600' : 'text-muted-foreground'}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{webhook.name}</p>
                          <Badge variant={webhook.isActive ? 'default' : 'secondary'}>
                            {webhook.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground truncate">{webhook.url}</p>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-xs text-muted-foreground">
                            {webhook.events.length} events
                          </span>
                          {webhook.lastTriggered && (
                            <span className="text-xs text-muted-foreground">
                              Last triggered {formatDistanceToNow(new Date(webhook.lastTriggered), { addSuffix: true })}
                            </span>
                          )}
                          <span className="text-xs text-emerald-600">{webhook.successCount} success</span>
                          {webhook.failureCount > 0 && (
                            <span className="text-xs text-red-600">{webhook.failureCount} failed</span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={webhook.isActive}
                          onCheckedChange={(checked) => handleToggleWebhook(webhook.id, checked)}
                        />
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleTestWebhook(webhook)}
                          disabled={testingWebhook === webhook.id}
                        >
                          {testingWebhook === webhook.id ? (
                            <RefreshCw className="h-4 w-4 animate-spin" />
                          ) : (
                            <Play className="h-4 w-4" />
                          )}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openEditDialog(webhook)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="outline" size="sm">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete webhook?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This will permanently delete "{webhook.name}" and stop all events from being sent.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteWebhook(webhook.id)}>
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-amber-500" />
                Zapier Templates
              </CardTitle>
              <CardDescription>Quick-start templates for common integrations</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                {zapierTemplates.map((template, index) => (
                  <div
                    key={index}
                    className="p-4 border rounded-lg hover:bg-muted/30 transition-colors cursor-pointer group"
                    onClick={() => {
                      setFormData({
                        name: template.name,
                        url: '',
                        events: template.events,
                        secret: '',
                        headers: '',
                      });
                      setIsDialogOpen(true);
                    }}
                  >
                    <div className="flex items-start gap-3">
                      <div className="h-10 w-10 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                        <Zap className="h-5 w-5 text-amber-600" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium group-hover:text-primary transition-colors">{template.name}</p>
                        <p className="text-sm text-muted-foreground">{template.description}</p>
                        <div className="flex gap-1 mt-2">
                          {template.events.map((e) => (
                            <Badge key={e} variant="secondary" className="text-xs">
                              {e}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 p-4 bg-muted/30 rounded-lg">
                <h3 className="font-medium flex items-center gap-2 mb-2">
                  <Globe className="h-4 w-4" />
                  Custom Endpoint
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  You can also configure webhooks to send events to your own API endpoints.
                </p>
                <div className="bg-background rounded-md p-3 font-mono text-xs overflow-x-auto">
                  <pre>{`POST https://your-api.com/webhook
Content-Type: application/json

{
  "event": "order.created",
  "timestamp": "2024-01-15T10:30:00Z",
  "store_id": "your-store-id",
  "data": {
    "order_id": "...",
    "order_number": "1001",
    "total": 99.99
  }
}`}</pre>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="logs" className="space-y-4">
          <Card>
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <History className="h-5 w-5 text-muted-foreground" />
                    Webhook Logs
                  </CardTitle>
                  <CardDescription>Recent webhook delivery attempts</CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={loadWebhooks}>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {webhookLogs.length === 0 ? (
                <div className="text-center py-12">
                  <Activity className="h-12 w-12 mx-auto text-muted-foreground/40 mb-4" />
                  <p className="font-medium mb-1">No webhook logs yet</p>
                  <p className="text-sm text-muted-foreground">
                    Logs will appear here when webhooks are triggered
                  </p>
                </div>
              ) : (
                <ScrollArea className="h-[400px]">
                  <div className="space-y-2">
                    {webhookLogs.map((log) => {
                      const webhook = webhooks.find(w => w.id === log.webhookId);
                      return (
                        <div
                          key={log.id}
                          className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors"
                        >
                          <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${
                            log.status === 'success' 
                              ? 'bg-emerald-100 dark:bg-emerald-900/30' 
                              : log.status === 'failed'
                              ? 'bg-red-100 dark:bg-red-900/30'
                              : 'bg-amber-100 dark:bg-amber-900/30'
                          }`}>
                            {log.status === 'success' ? (
                              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                            ) : log.status === 'failed' ? (
                              <XCircle className="h-4 w-4 text-red-600" />
                            ) : (
                              <Clock className="h-4 w-4 text-amber-600" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="font-medium text-sm">{log.event}</p>
                              {log.responseCode && (
                                <Badge variant={log.status === 'success' ? 'default' : 'destructive'}>
                                  {log.responseCode}
                                </Badge>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground truncate">
                              {webhook?.name || 'Unknown webhook'}
                            </p>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {formatDistanceToNow(new Date(log.timestamp), { addSuffix: true })}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
