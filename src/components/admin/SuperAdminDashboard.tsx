// Super Admin Dashboard - Complete Platform Control Center
import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  LayoutDashboard, Store, Users, CreditCard, Activity, Settings, 
  BarChart3, Shield, Bell, MessageSquare, Database, Globe
} from 'lucide-react';
import { AdminOverviewPanel } from './panels/AdminOverviewPanel';
import { AdminStoresPanel } from './panels/AdminStoresPanel';
import { AdminUsersPanel } from './panels/AdminUsersPanel';
import { AdminBillingPanel } from './panels/AdminBillingPanel';
import { AdminAnalyticsPanel } from './panels/AdminAnalyticsPanel';
import { AdminActivityPanel } from './panels/AdminActivityPanel';
import { AdminConfigPanel } from './panels/AdminConfigPanel';

type TabId = 'overview' | 'stores' | 'users' | 'billing' | 'analytics' | 'activity' | 'config';

interface TabConfig {
  id: TabId;
  label: string;
  icon: React.ElementType;
  badge?: number;
  description: string;
}

const ADMIN_TABS: TabConfig[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, description: 'Platform summary & alerts' },
  { id: 'stores', label: 'Stores', icon: Store, description: 'Manage tenant stores' },
  { id: 'users', label: 'Users', icon: Users, description: 'User & merchant management' },
  { id: 'billing', label: 'Billing', icon: CreditCard, description: 'Subscriptions & payments' },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, description: 'Platform metrics & reports' },
  { id: 'activity', label: 'Activity', icon: Activity, description: 'Event logs & audit trail' },
  { id: 'config', label: 'Settings', icon: Settings, description: 'Platform configuration' },
];

export function SuperAdminDashboard() {
  const [activeTab, setActiveTab] = useState<TabId>('overview');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center">
              <Shield className="h-5 w-5 text-primary-foreground" />
            </div>
            Platform Control Center
          </h1>
          <p className="text-muted-foreground mt-1">
            Multi-tenant e-commerce SaaS administration
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="px-3 py-1">
            <Globe className="h-3 w-3 mr-1" />
            E-ComETS
          </Badge>
        </div>
      </div>

      {/* Tabs Navigation */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as TabId)} className="space-y-6">
        <div className="border-b">
          <TabsList className="h-auto p-0 bg-transparent gap-0">
            {ADMIN_TABS.map((tab) => (
              <TabsTrigger
                key={tab.id}
                value={tab.id}
                className="relative h-12 px-4 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
              >
                <div className="flex items-center gap-2">
                  <tab.icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{tab.label}</span>
                  {tab.badge && tab.badge > 0 && (
                    <Badge variant="destructive" className="h-5 min-w-5 px-1.5 text-xs">
                      {tab.badge}
                    </Badge>
                  )}
                </div>
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        {/* Tab Content */}
        <TabsContent value="overview" className="mt-0">
          <AdminOverviewPanel />
        </TabsContent>
        
        <TabsContent value="stores" className="mt-0">
          <AdminStoresPanel />
        </TabsContent>
        
        <TabsContent value="users" className="mt-0">
          <AdminUsersPanel />
        </TabsContent>
        
        <TabsContent value="billing" className="mt-0">
          <AdminBillingPanel />
        </TabsContent>
        
        <TabsContent value="analytics" className="mt-0">
          <AdminAnalyticsPanel />
        </TabsContent>
        
        <TabsContent value="activity" className="mt-0">
          <AdminActivityPanel />
        </TabsContent>
        
        <TabsContent value="config" className="mt-0">
          <AdminConfigPanel />
        </TabsContent>
      </Tabs>
    </div>
  );
}
