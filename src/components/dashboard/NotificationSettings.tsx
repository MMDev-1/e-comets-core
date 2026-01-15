import { useState, useEffect } from 'react';
import { useStore } from '@/hooks/useStore';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { 
  MessageCircle, Save, RotateCcw, Info, Palette, Mail, Bell, 
  ShoppingCart, Package, UserPlus, AlertTriangle, CheckCircle, 
  Smartphone, Zap, Settings, Send
} from 'lucide-react';

type TemplateStatus = 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'canceled';

interface WhatsAppTemplates {
  confirmed: string;
  processing: string;
  shipped: string;
  delivered: string;
  canceled: string;
}

interface EmailTemplate {
  subject: string;
  body: string;
}

interface EmailTemplates {
  confirmed: EmailTemplate;
  processing: EmailTemplate;
  shipped: EmailTemplate;
  delivered: EmailTemplate;
  canceled: EmailTemplate;
}

interface AlertSettings {
  newOrders: boolean;
  lowStock: boolean;
  customerSignups: boolean;
  orderShipped: boolean;
  orderDelivered: boolean;
  refundRequests: boolean;
}

export interface WhatsAppWidgetSettings {
  enabled: boolean;
  position: 'bottom-right' | 'bottom-left';
  buttonColor: string;
  welcomeMessage: string;
  responseTime: string;
  headerTitle: string;
}

const defaultWhatsAppTemplates: WhatsAppTemplates = {
  confirmed: "Hi {customer_name}! Great news - your order #{order_number} has been confirmed. We're preparing it for shipment. Thank you for shopping with {store_name}!",
  processing: "Hi {customer_name}! Your order #{order_number} is now being processed. We'll notify you once it ships. Thank you for your patience!",
  shipped: "Hi {customer_name}! Your order #{order_number} has been shipped! You can track your order using the tracking information provided. Thank you for shopping with {store_name}!",
  delivered: "Hi {customer_name}! Your order #{order_number} has been delivered. We hope you love your purchase! If you have any questions, feel free to reach out.",
  canceled: "Hi {customer_name}, we're sorry to inform you that your order #{order_number} has been canceled. If you have any questions, please contact us.",
};

const defaultEmailTemplates: EmailTemplates = {
  confirmed: {
    subject: "Order Confirmed - #{order_number}",
    body: "Hi {customer_name},\n\nGreat news! Your order #{order_number} has been confirmed.\n\nWe're now preparing your items for shipment. You'll receive another email once your order has shipped.\n\nOrder Total: {order_total}\n\nThank you for shopping with {store_name}!\n\nBest regards,\nThe {store_name} Team"
  },
  processing: {
    subject: "Order Processing - #{order_number}",
    body: "Hi {customer_name},\n\nYour order #{order_number} is now being processed.\n\nOur team is working hard to prepare your items. We'll notify you once it ships.\n\nThank you for your patience!\n\nBest regards,\nThe {store_name} Team"
  },
  shipped: {
    subject: "Your Order Has Shipped - #{order_number}",
    body: "Hi {customer_name},\n\nExciting news! Your order #{order_number} has been shipped!\n\nYou can track your package using the tracking information in your order details.\n\nThank you for shopping with {store_name}!\n\nBest regards,\nThe {store_name} Team"
  },
  delivered: {
    subject: "Order Delivered - #{order_number}",
    body: "Hi {customer_name},\n\nYour order #{order_number} has been delivered!\n\nWe hope you love your purchase. If you have any questions or feedback, please don't hesitate to reach out.\n\nThank you for choosing {store_name}!\n\nBest regards,\nThe {store_name} Team"
  },
  canceled: {
    subject: "Order Canceled - #{order_number}",
    body: "Hi {customer_name},\n\nWe're sorry to inform you that your order #{order_number} has been canceled.\n\nIf you didn't request this cancellation or have any questions, please contact us immediately.\n\nWe apologize for any inconvenience.\n\nBest regards,\nThe {store_name} Team"
  },
};

const defaultWidgetSettings: WhatsAppWidgetSettings = {
  enabled: true,
  position: 'bottom-right',
  buttonColor: '#25D366',
  welcomeMessage: 'Have questions? Chat with us on WhatsApp for quick support!',
  responseTime: 'Typically replies within minutes',
  headerTitle: 'Customer Support',
};

const defaultAlertSettings: AlertSettings = {
  newOrders: true,
  lowStock: true,
  customerSignups: false,
  orderShipped: true,
  orderDelivered: false,
  refundRequests: true,
};

const templateVariables = [
  { variable: '{customer_name}', description: "Customer's full name" },
  { variable: '{order_number}', description: 'Order number' },
  { variable: '{store_name}', description: 'Your store name' },
  { variable: '{order_total}', description: 'Order total amount' },
];

const colorPresets = [
  { name: 'WhatsApp Green', value: '#25D366' },
  { name: 'Blue', value: '#3B82F6' },
  { name: 'Purple', value: '#8B5CF6' },
  { name: 'Pink', value: '#EC4899' },
  { name: 'Orange', value: '#F97316' },
  { name: 'Teal', value: '#14B8A6' },
];

const statusConfig: Record<TemplateStatus, { label: string; color: string; bg: string }> = {
  confirmed: { label: 'Confirmed', color: 'text-blue-600', bg: 'bg-blue-500/10' },
  processing: { label: 'Processing', color: 'text-purple-600', bg: 'bg-purple-500/10' },
  shipped: { label: 'Shipped', color: 'text-cyan-600', bg: 'bg-cyan-500/10' },
  delivered: { label: 'Delivered', color: 'text-green-600', bg: 'bg-green-500/10' },
  canceled: { label: 'Canceled', color: 'text-red-600', bg: 'bg-red-500/10' },
};

export function NotificationSettings() {
  const { store, setStore } = useStore();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('alerts');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [whatsappTemplates, setWhatsappTemplates] = useState<WhatsAppTemplates>(defaultWhatsAppTemplates);
  const [emailTemplates, setEmailTemplates] = useState<EmailTemplates>(defaultEmailTemplates);
  const [widgetSettings, setWidgetSettings] = useState<WhatsAppWidgetSettings>(defaultWidgetSettings);
  const [alertSettings, setAlertSettings] = useState<AlertSettings>(defaultAlertSettings);
  const [emailNotificationsEnabled, setEmailNotificationsEnabled] = useState(true);
  const [merchantEmail, setMerchantEmail] = useState('');

  const templateStatuses: TemplateStatus[] = ['confirmed', 'processing', 'shipped', 'delivered', 'canceled'];

  useEffect(() => {
    if (store?.settings) {
      const settings = store.settings as { 
        contactInfo?: { whatsapp?: string; email?: string };
        whatsappTemplates?: WhatsAppTemplates;
        emailTemplates?: EmailTemplates;
        whatsappWidget?: WhatsAppWidgetSettings;
        emailNotificationsEnabled?: boolean;
        alertSettings?: AlertSettings;
        merchantEmail?: string;
      };
      setPhoneNumber(settings.contactInfo?.whatsapp || '');
      setMerchantEmail(settings.merchantEmail || settings.contactInfo?.email || '');
      if (settings.whatsappTemplates) setWhatsappTemplates({ ...defaultWhatsAppTemplates, ...settings.whatsappTemplates });
      if (settings.emailTemplates) setEmailTemplates({ ...defaultEmailTemplates, ...settings.emailTemplates });
      if (settings.whatsappWidget) setWidgetSettings({ ...defaultWidgetSettings, ...settings.whatsappWidget });
      if (settings.emailNotificationsEnabled !== undefined) setEmailNotificationsEnabled(settings.emailNotificationsEnabled);
      if (settings.alertSettings) setAlertSettings({ ...defaultAlertSettings, ...settings.alertSettings });
    }
  }, [store]);

  const handleSave = async () => {
    if (!store) return;
    setSaving(true);

    const currentSettings = (store.settings || {}) as Record<string, unknown>;
    const updatedSettings = {
      ...currentSettings,
      contactInfo: {
        ...(currentSettings.contactInfo as Record<string, unknown> || {}),
        whatsapp: phoneNumber,
      },
      merchantEmail,
      alertSettings: {
        newOrders: alertSettings.newOrders,
        lowStock: alertSettings.lowStock,
        customerSignups: alertSettings.customerSignups,
        orderShipped: alertSettings.orderShipped,
        orderDelivered: alertSettings.orderDelivered,
        refundRequests: alertSettings.refundRequests,
      },
      whatsappTemplates: {
        confirmed: whatsappTemplates.confirmed,
        processing: whatsappTemplates.processing,
        shipped: whatsappTemplates.shipped,
        delivered: whatsappTemplates.delivered,
        canceled: whatsappTemplates.canceled,
      },
      emailTemplates: {
        confirmed: { subject: emailTemplates.confirmed.subject, body: emailTemplates.confirmed.body },
        processing: { subject: emailTemplates.processing.subject, body: emailTemplates.processing.body },
        shipped: { subject: emailTemplates.shipped.subject, body: emailTemplates.shipped.body },
        delivered: { subject: emailTemplates.delivered.subject, body: emailTemplates.delivered.body },
        canceled: { subject: emailTemplates.canceled.subject, body: emailTemplates.canceled.body },
      },
      emailNotificationsEnabled,
      whatsappWidget: {
        enabled: widgetSettings.enabled,
        position: widgetSettings.position,
        buttonColor: widgetSettings.buttonColor,
        welcomeMessage: widgetSettings.welcomeMessage,
        responseTime: widgetSettings.responseTime,
        headerTitle: widgetSettings.headerTitle,
      },
    };

    const { error } = await supabase
      .from('stores')
      .update({ settings: updatedSettings })
      .eq('id', store.id);

    if (error) {
      toast({ variant: 'destructive', title: 'Error saving settings', description: error.message });
    } else {
      toast({ title: 'Settings saved successfully!' });
      setStore({ ...store, settings: updatedSettings });
    }
    setSaving(false);
  };

  const handleResetWhatsAppTemplate = (status: TemplateStatus) => {
    setWhatsappTemplates(prev => ({ ...prev, [status]: defaultWhatsAppTemplates[status] }));
    toast({ title: `WhatsApp ${status} template reset` });
  };

  const handleResetEmailTemplate = (status: TemplateStatus) => {
    setEmailTemplates(prev => ({ ...prev, [status]: defaultEmailTemplates[status] }));
    toast({ title: `Email ${status} template reset` });
  };

  const previewTemplate = (template: string) => {
    return template
      .replace(/{customer_name}/g, 'John Doe')
      .replace(/{order_number}/g, 'ORD-12345')
      .replace(/{store_name}/g, store?.name || 'Your Store')
      .replace(/{order_total}/g, '$99.99');
  };

  const enabledAlertsCount = Object.values(alertSettings).filter(Boolean).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Notification Settings</h2>
          <p className="text-muted-foreground">Configure alerts, email templates, and WhatsApp integration</p>
        </div>
        <Button onClick={handleSave} disabled={saving}>
          {saving ? <RotateCcw className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
          Save Changes
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-muted/30 border-0">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center">
                <Bell className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <p className="text-3xl font-bold">{enabledAlertsCount}</p>
                <p className="text-sm text-muted-foreground">Active Alerts</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-muted/30 border-0">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center">
                <Mail className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <p className="text-3xl font-bold">{emailNotificationsEnabled ? 'On' : 'Off'}</p>
                <p className="text-sm text-muted-foreground">Email Alerts</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-muted/30 border-0">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center">
                <MessageCircle className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <p className="text-3xl font-bold">{phoneNumber ? 'Set' : 'Not Set'}</p>
                <p className="text-sm text-muted-foreground">WhatsApp</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-muted/30 border-0">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center">
                <Smartphone className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <p className="text-3xl font-bold">{widgetSettings.enabled ? 'On' : 'Off'}</p>
                <p className="text-sm text-muted-foreground">Chat Widget</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="w-full justify-start bg-muted/50 p-1 h-auto flex-wrap">
          <TabsTrigger value="alerts" className="gap-2 data-[state=active]:bg-background">
            <Bell className="h-4 w-4" />
            Email Alerts
          </TabsTrigger>
          <TabsTrigger value="whatsapp" className="gap-2 data-[state=active]:bg-background">
            <MessageCircle className="h-4 w-4" />
            WhatsApp
          </TabsTrigger>
          <TabsTrigger value="templates" className="gap-2 data-[state=active]:bg-background">
            <Mail className="h-4 w-4" />
            Templates
          </TabsTrigger>
          <TabsTrigger value="widget" className="gap-2 data-[state=active]:bg-background">
            <Palette className="h-4 w-4" />
            Chat Widget
          </TabsTrigger>
        </TabsList>

        {/* Email Alerts Tab */}
        <TabsContent value="alerts" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Bell className="h-5 w-5 text-muted-foreground" />
                    Email Notifications
                  </CardTitle>
                  <CardDescription>Get notified about important store events</CardDescription>
                </div>
                <Switch checked={emailNotificationsEnabled} onCheckedChange={setEmailNotificationsEnabled} />
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Notification Email</Label>
                <Input
                  type="email"
                  value={merchantEmail}
                  onChange={(e) => setMerchantEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="h-11"
                />
                <p className="text-xs text-muted-foreground">Alerts will be sent to this email address</p>
              </div>

              <Separator />

              <div className="space-y-4">
                <Label>Alert Types</Label>
                
                {/* Order Alerts */}
                <div className="space-y-3">
                  <p className="text-sm font-medium text-muted-foreground">Orders</p>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-4 rounded-lg border">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                          <ShoppingCart className="h-5 w-5 text-green-500" />
                        </div>
                        <div>
                          <p className="font-medium">New Orders</p>
                          <p className="text-sm text-muted-foreground">Get notified when you receive a new order</p>
                        </div>
                      </div>
                      <Switch 
                        checked={alertSettings.newOrders} 
                        onCheckedChange={(checked) => setAlertSettings(prev => ({ ...prev, newOrders: checked }))} 
                      />
                    </div>

                    <div className="flex items-center justify-between p-4 rounded-lg border">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                          <Send className="h-5 w-5 text-blue-500" />
                        </div>
                        <div>
                          <p className="font-medium">Order Shipped</p>
                          <p className="text-sm text-muted-foreground">Confirmation when orders are shipped</p>
                        </div>
                      </div>
                      <Switch 
                        checked={alertSettings.orderShipped} 
                        onCheckedChange={(checked) => setAlertSettings(prev => ({ ...prev, orderShipped: checked }))} 
                      />
                    </div>

                    <div className="flex items-center justify-between p-4 rounded-lg border">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-red-500/10 flex items-center justify-center">
                          <AlertTriangle className="h-5 w-5 text-red-500" />
                        </div>
                        <div>
                          <p className="font-medium">Refund Requests</p>
                          <p className="text-sm text-muted-foreground">Alert when customers request refunds</p>
                        </div>
                      </div>
                      <Switch 
                        checked={alertSettings.refundRequests} 
                        onCheckedChange={(checked) => setAlertSettings(prev => ({ ...prev, refundRequests: checked }))} 
                      />
                    </div>
                  </div>
                </div>

                {/* Inventory Alerts */}
                <div className="space-y-3">
                  <p className="text-sm font-medium text-muted-foreground">Inventory</p>
                  <div className="flex items-center justify-between p-4 rounded-lg border">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-orange-500/10 flex items-center justify-center">
                        <Package className="h-5 w-5 text-orange-500" />
                      </div>
                      <div>
                        <p className="font-medium">Low Stock Alerts</p>
                        <p className="text-sm text-muted-foreground">Get notified when products are running low</p>
                      </div>
                    </div>
                    <Switch 
                      checked={alertSettings.lowStock} 
                      onCheckedChange={(checked) => setAlertSettings(prev => ({ ...prev, lowStock: checked }))} 
                    />
                  </div>
                </div>

                {/* Customer Alerts */}
                <div className="space-y-3">
                  <p className="text-sm font-medium text-muted-foreground">Customers</p>
                  <div className="flex items-center justify-between p-4 rounded-lg border">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                        <UserPlus className="h-5 w-5 text-purple-500" />
                      </div>
                      <div>
                        <p className="font-medium">Customer Signups</p>
                        <p className="text-sm text-muted-foreground">Alert when new customers register</p>
                      </div>
                    </div>
                    <Switch 
                      checked={alertSettings.customerSignups} 
                      onCheckedChange={(checked) => setAlertSettings(prev => ({ ...prev, customerSignups: checked }))} 
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* WhatsApp Tab */}
        <TabsContent value="whatsapp" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <MessageCircle className="h-5 w-5 text-green-500" />
                WhatsApp Business Number
              </CardTitle>
              <CardDescription>Used for customer support and order notifications</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Phone Number (with country code)</Label>
                <div className="flex gap-2">
                  <Input
                    placeholder="+1234567890"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="h-11 font-mono"
                  />
                  {phoneNumber && (
                    <Button
                      variant="outline"
                      onClick={() => window.open(`https://wa.me/${phoneNumber.replace(/[\s-]/g, '').replace(/^\+/, '')}`, '_blank')}
                      className="h-11"
                    >
                      Test
                    </Button>
                  )}
                </div>
              </div>

              {/* WhatsApp Templates */}
              <Separator />
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Order Status Templates</Label>
                  <Button variant="ghost" size="sm" onClick={() => setWhatsappTemplates(defaultWhatsAppTemplates)}>
                    <RotateCcw className="h-3 w-3 mr-2" />
                    Reset All
                  </Button>
                </div>
                
                <Tabs defaultValue="confirmed" className="w-full">
                  <TabsList className="grid grid-cols-5 w-full">
                    {templateStatuses.map((status) => (
                      <TabsTrigger key={status} value={status} className="text-xs">
                        {statusConfig[status].label}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                  
                  {templateStatuses.map((status) => (
                    <TabsContent key={status} value={status} className="space-y-4 mt-4">
                      <div className="flex items-center justify-between">
                        <Badge className={`${statusConfig[status].bg} ${statusConfig[status].color}`}>
                          {statusConfig[status].label}
                        </Badge>
                        <Button variant="ghost" size="sm" onClick={() => handleResetWhatsAppTemplate(status)}>
                          <RotateCcw className="h-3 w-3 mr-1" />
                          Reset
                        </Button>
                      </div>
                      <Textarea
                        value={whatsappTemplates[status]}
                        onChange={(e) => setWhatsappTemplates(prev => ({ ...prev, [status]: e.target.value }))}
                        rows={4}
                        className="resize-none"
                      />
                      <div className="p-3 bg-muted/50 rounded-lg">
                        <p className="text-xs font-medium text-muted-foreground mb-1">Preview:</p>
                        <p className="text-sm">{previewTemplate(whatsappTemplates[status])}</p>
                      </div>
                    </TabsContent>
                  ))}
                </Tabs>
              </div>
            </CardContent>
          </Card>

          {/* Variables Help */}
          <Card className="bg-muted/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Info className="h-4 w-4" />
                Available Variables
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid sm:grid-cols-2 gap-3">
                {templateVariables.map(({ variable, description }) => (
                  <div key={variable} className="flex items-center gap-2">
                    <code className="text-xs bg-background px-2 py-1 rounded font-mono">{variable}</code>
                    <span className="text-xs text-muted-foreground">{description}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Email Templates Tab */}
        <TabsContent value="templates" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Mail className="h-5 w-5 text-blue-500" />
                    Email Templates
                  </CardTitle>
                  <CardDescription>Customize emails sent to customers</CardDescription>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setEmailTemplates(defaultEmailTemplates)}>
                  <RotateCcw className="h-3 w-3 mr-2" />
                  Reset All
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="confirmed" className="w-full">
                <TabsList className="grid grid-cols-5 w-full">
                  {templateStatuses.map((status) => (
                    <TabsTrigger key={status} value={status} className="text-xs">
                      {statusConfig[status].label}
                    </TabsTrigger>
                  ))}
                </TabsList>
                
                {templateStatuses.map((status) => (
                  <TabsContent key={status} value={status} className="space-y-4 mt-4">
                    <div className="flex items-center justify-between">
                      <Badge className={`${statusConfig[status].bg} ${statusConfig[status].color}`}>
                        {statusConfig[status].label}
                      </Badge>
                      <Button variant="ghost" size="sm" onClick={() => handleResetEmailTemplate(status)}>
                        <RotateCcw className="h-3 w-3 mr-1" />
                        Reset
                      </Button>
                    </div>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>Subject Line</Label>
                        <Input
                          value={emailTemplates[status].subject}
                          onChange={(e) => setEmailTemplates(prev => ({
                            ...prev,
                            [status]: { ...prev[status], subject: e.target.value }
                          }))}
                          className="h-11"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Email Body</Label>
                        <Textarea
                          value={emailTemplates[status].body}
                          onChange={(e) => setEmailTemplates(prev => ({
                            ...prev,
                            [status]: { ...prev[status], body: e.target.value }
                          }))}
                          rows={8}
                          className="resize-none font-mono text-sm"
                        />
                      </div>
                    </div>
                  </TabsContent>
                ))}
              </Tabs>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Chat Widget Tab */}
        <TabsContent value="widget" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Smartphone className="h-5 w-5 text-muted-foreground" />
                    WhatsApp Chat Widget
                  </CardTitle>
                  <CardDescription>Floating chat button on your storefront</CardDescription>
                </div>
                <Switch checked={widgetSettings.enabled} onCheckedChange={(enabled) => setWidgetSettings(prev => ({ ...prev, enabled }))} />
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Position</Label>
                  <Select 
                    value={widgetSettings.position} 
                    onValueChange={(v) => setWidgetSettings(prev => ({ ...prev, position: v as 'bottom-right' | 'bottom-left' }))}
                  >
                    <SelectTrigger className="h-11">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bottom-right">Bottom Right</SelectItem>
                      <SelectItem value="bottom-left">Bottom Left</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Header Title</Label>
                  <Input
                    value={widgetSettings.headerTitle}
                    onChange={(e) => setWidgetSettings(prev => ({ ...prev, headerTitle: e.target.value }))}
                    placeholder="Customer Support"
                    className="h-11"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Welcome Message</Label>
                <Textarea
                  value={widgetSettings.welcomeMessage}
                  onChange={(e) => setWidgetSettings(prev => ({ ...prev, welcomeMessage: e.target.value }))}
                  rows={2}
                  className="resize-none"
                />
              </div>

              <div className="space-y-2">
                <Label>Response Time Text</Label>
                <Input
                  value={widgetSettings.responseTime}
                  onChange={(e) => setWidgetSettings(prev => ({ ...prev, responseTime: e.target.value }))}
                  placeholder="Typically replies within minutes"
                  className="h-11"
                />
              </div>

              <Separator />

              <div className="space-y-3">
                <Label>Button Color</Label>
                <div className="flex items-center gap-4">
                  <div 
                    className="h-12 w-12 rounded-xl border-2 shadow-inner shrink-0"
                    style={{ backgroundColor: widgetSettings.buttonColor }}
                  />
                  <Input
                    type="color"
                    value={widgetSettings.buttonColor}
                    onChange={(e) => setWidgetSettings(prev => ({ ...prev, buttonColor: e.target.value }))}
                    className="h-11 w-16 p-1 cursor-pointer"
                  />
                  <Input
                    value={widgetSettings.buttonColor}
                    onChange={(e) => setWidgetSettings(prev => ({ ...prev, buttonColor: e.target.value }))}
                    className="h-11 font-mono uppercase flex-1"
                    maxLength={7}
                  />
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {colorPresets.map((preset) => (
                    <button
                      key={preset.value}
                      onClick={() => setWidgetSettings(prev => ({ ...prev, buttonColor: preset.value }))}
                      className={`h-8 w-8 rounded-lg border-2 transition-all hover:scale-110 ${
                        widgetSettings.buttonColor === preset.value ? 'border-foreground ring-2 ring-offset-2 ring-offset-background ring-primary' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: preset.value }}
                      title={preset.name}
                    />
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}