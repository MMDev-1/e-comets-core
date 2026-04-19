// Super Admin Dashboard - Complete Platform Control Center
import { useEffect, useMemo, useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  LayoutDashboard, Store, Users, CreditCard, Activity, Settings, 
  BarChart3, Shield, Globe, Mail, FileText, Key, Brain, MessageSquare, LogOut
} from 'lucide-react';
import { AdminOverviewPanel } from './panels/AdminOverviewPanel';
import { AdminStoresPanel } from './panels/AdminStoresPanel';
import { AdminUsersPanel } from './panels/AdminUsersPanel';
import { AdminBillingPanel } from './panels/AdminBillingPanel';
import { AdminAnalyticsPanel } from './panels/AdminAnalyticsPanel';
import { AdminActivityPanel } from './panels/AdminActivityPanel';
import { AdminConfigPanel } from './panels/AdminConfigPanel';
import { AdminCommunicationsPanel } from './panels/AdminCommunicationsPanel';
import { AdminReports } from './AdminReports';
import { AdminAccessControl } from './AdminAccessControl';
import { AdminAIGovernance } from './AdminAIGovernance';
import AdminSupportChat from './AdminSupportChat';
import ecometsLogo from '@/assets/ecomets-logo.jpeg';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { usePathname, useRouter } from 'next/navigation';

type TabId =
  | 'overview'
  | 'stores'
  | 'users'
  | 'communications'
  | 'chat'
  | 'reports'
  | 'billing'
  | 'analytics'
  | 'activity'
  | 'access'
  | 'ai'
  | 'config';

interface TabConfig {
  id: TabId;
  label: string;
  icon: React.ElementType;
  badge?: number;
  description: string;
}

const ADMIN_SECTIONS: Array<{ label: string; items: TabConfig[] }> = [
  {
    label: 'Core',
    items: [
      { id: 'overview', label: 'Overview', icon: LayoutDashboard, description: 'Platform summary & alerts' },
      { id: 'stores', label: 'Stores', icon: Store, description: 'Manage tenant stores' },
      { id: 'users', label: 'Users', icon: Users, description: 'User & merchant management' },
    ],
  },
  {
    label: 'Support',
    items: [
      { id: 'chat', label: 'Live Chat', icon: MessageSquare, description: 'Real-time merchant support' },
      { id: 'communications', label: 'Comms', icon: Mail, description: 'Bulk email & outreach' },
    ],
  },
  {
    label: 'Operations',
    items: [
      { id: 'billing', label: 'Billing', icon: CreditCard, description: 'Subscriptions & payments' },
      { id: 'analytics', label: 'Analytics', icon: BarChart3, description: 'Platform metrics & reports' },
      { id: 'reports', label: 'Reports', icon: FileText, description: 'Exports & reporting' },
      { id: 'activity', label: 'Activity', icon: Activity, description: 'Event logs & audit trail' },
    ],
  },
  {
    label: 'Governance',
    items: [
      { id: 'access', label: 'Access', icon: Key, description: 'Staff access control' },
      { id: 'ai', label: 'AI', icon: Brain, description: 'AI governance & flags' },
      { id: 'config', label: 'System', icon: Settings, description: 'Platform configuration' },
    ],
  },
];

const TAB_DEFAULT_ROUTES: Record<TabId, string> = {
  overview: '/admin',
  stores: '/admin/stores',
  users: '/admin/users',
  communications: '/admin/support',
  chat: '/admin/chat',
  reports: '/admin/reports',
  billing: '/admin/subscriptions',
  analytics: '/admin/analytics',
  activity: '/admin/activity',
  access: '/admin/access',
  ai: '/admin/ai',
  config: '/admin/settings',
};

const ROUTE_TO_TAB: Array<{ path: string; tab: TabId }> = [
  { path: '/admin/chat', tab: 'chat' },
  { path: '/admin/support', tab: 'communications' },
  { path: '/admin/newsletter', tab: 'communications' },
  { path: '/admin/reports', tab: 'reports' },
  { path: '/admin/subscriptions', tab: 'billing' },
  { path: '/admin/settings', tab: 'config' },
  { path: '/admin/analytics', tab: 'analytics' },
  { path: '/admin/activity', tab: 'activity' },
  { path: '/admin/access', tab: 'access' },
  { path: '/admin/ai', tab: 'ai' },
  { path: '/admin/stores', tab: 'stores' },
  { path: '/admin/users', tab: 'users' },
  { path: '/admin/merchants', tab: 'users' },
  { path: '/admin', tab: 'overview' },
];

export function SuperAdminDashboard() {
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [isSigningOut, setIsSigningOut] = useState(false);
  const { signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const allTabs = useMemo(() => ADMIN_SECTIONS.flatMap((section) => section.items), []);

  useEffect(() => {
    const matched = ROUTE_TO_TAB.find((route) =>
      route.path === '/admin' ? pathname === '/admin' : (pathname ?? '').startsWith(route.path)
    );
    if (matched && matched.tab !== activeTab) {
      setActiveTab(matched.tab);
    }
  }, [pathname, activeTab]);

  const handleTabChange = (value: string) => {
    const nextTab = value as TabId;
    setActiveTab(nextTab);
    router.push(TAB_DEFAULT_ROUTES[nextTab]);
  };

  const handleSignOut = async () => {
    setIsSigningOut(true);
    await signOut();
    router.push('/admin/auth');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl overflow-hidden border border-muted">
              <img src={ecometsLogo as unknown as string} alt="E-ComETS" className="h-full w-full object-cover" />
            </div>
            E-ComETS Control Center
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
          <Button variant="outline" onClick={handleSignOut} disabled={isSigningOut}>
            <LogOut className="h-4 w-4 mr-2" />
            {isSigningOut ? 'Signing out...' : 'Sign out'}
          </Button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
          <div className="space-y-4">
            <div className="rounded-lg border bg-card p-3">
              <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground px-2 pb-2">
                Navigation
              </div>
              <div className="space-y-4">
                {ADMIN_SECTIONS.map((section) => (
                  <div key={section.label} className="space-y-2">
                    <div className="px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      {section.label}
                    </div>
                    <TabsList className="h-auto w-full flex flex-col bg-transparent p-0">
                      {section.items.map((tab) => (
                        <TabsTrigger
                          key={tab.id}
                          value={tab.id}
                          className="w-full justify-start gap-3 rounded-md px-3 py-2 data-[state=active]:bg-primary/10 data-[state=active]:text-primary"
                        >
                          <tab.icon className="h-4 w-4" />
                          <div className="text-left">
                            <div className="text-sm font-medium">{tab.label}</div>
                            <div className="text-xs text-muted-foreground">{tab.description}</div>
                          </div>
                        </TabsTrigger>
                      ))}
                    </TabsList>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-lg border bg-card px-4 py-3">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Shield className="h-4 w-4" />
                <span>{allTabs.length} sections available</span>
              </div>
            </div>
          </div>

          <div className="min-w-0">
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

            <TabsContent value="chat" className="mt-0">
              <AdminSupportChat />
            </TabsContent>

            <TabsContent value="communications" className="mt-0">
              <AdminCommunicationsPanel />
            </TabsContent>

            <TabsContent value="reports" className="mt-0">
              <AdminReports />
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

            <TabsContent value="access" className="mt-0">
              <AdminAccessControl />
            </TabsContent>

            <TabsContent value="ai" className="mt-0">
              <AdminAIGovernance />
            </TabsContent>
            
            <TabsContent value="config" className="mt-0">
              <AdminConfigPanel />
            </TabsContent>
          </div>
        </div>
      </Tabs>
    </div>
  );
}
