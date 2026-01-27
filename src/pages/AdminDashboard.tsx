// Admin Dashboard - Platform management
import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminOverview } from '@/components/admin/AdminOverview';
import { AdminStoreManagement } from '@/components/admin/AdminStoreManagement';
import { AdminUserManagement } from '@/components/admin/AdminUserManagement';
import { AdminMerchants } from '@/components/admin/AdminMerchants';
import { AdminStoreAnalytics } from '@/components/admin/AdminStoreAnalytics';
import { AdminAccessControl } from '@/components/admin/AdminAccessControl';
import { AdminNewsletterBroadcast } from '@/components/admin/AdminNewsletterBroadcast';
import { AdminActivityLog } from '@/components/admin/AdminActivityLog';
import { AdminReports } from '@/components/admin/AdminReports';
import { AdminSubscriptions } from '@/components/dashboard/AdminSubscriptions';
import { AdminAIGovernance } from '@/components/admin/AdminAIGovernance';
import { AdminMerchantSupport } from '@/components/admin/AdminMerchantSupport';
import AdminSupportChat from '@/components/admin/AdminSupportChat';
import { SubscriptionSettings } from '@/components/dashboard/SubscriptionSettings';
import DemoDataSetup from '@/pages/admin/DemoDataSetup';
import { Loader2, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminDashboard() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    async function checkAdminRole() {
      if (!user) return;
      
      const { data } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .eq('role', 'admin')
        .maybeSingle();

      setIsAdmin(!!data);
      setLoading(false);
    }

    if (user) {
      checkAdminRole();
    }
  }, [user]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <ShieldAlert className="h-16 w-16 mx-auto text-destructive" />
          <h1 className="text-2xl font-bold text-foreground">Access Denied</h1>
          <p className="text-muted-foreground">You don't have admin privileges to access this area.</p>
          <Button onClick={() => navigate('/')}>Go to Homepage</Button>
        </div>
      </div>
    );
  }

  const getContent = () => {
    const path = location.pathname;
    
    if (path === '/admin/users') return <AdminUserManagement />;
    if (path === '/admin/merchants') return <AdminMerchants />;
    if (path === '/admin/stores') return <AdminStoreManagement />;
    if (path === '/admin/analytics') return <AdminStoreAnalytics />;
    if (path === '/admin/access') return <AdminAccessControl />;
    if (path === '/admin/newsletter') return <AdminNewsletterBroadcast />;
    if (path === '/admin/subscriptions') return <AdminSubscriptions />;
    if (path === '/admin/settings') return <SubscriptionSettings />;
    if (path === '/admin/activity') return <AdminActivityLog />;
    if (path === '/admin/reports') return <AdminReports />;
    if (path === '/admin/support') return <AdminMerchantSupport />;
    if (path === '/admin/chat') return <AdminSupportChat />;
    if (path === '/admin/ai') return <AdminAIGovernance />;
    if (path === '/admin/demo') return <DemoDataSetup />;
    
    return <AdminOverview />;
  };

  const getTitle = () => {
    const path = location.pathname;
    if (path === '/admin/users') return 'All Users';
    if (path === '/admin/merchants') return 'Merchants';
    if (path === '/admin/stores') return 'All Stores';
    if (path === '/admin/analytics') return 'Analytics';
    if (path === '/admin/access') return 'Access Control';
    if (path === '/admin/newsletter') return 'Newsletter';
    if (path === '/admin/subscriptions') return 'Subscriptions';
    if (path === '/admin/settings') return 'Plan Settings';
    if (path === '/admin/activity') return 'Activity Log';
    if (path === '/admin/reports') return 'Reports';
    if (path === '/admin/support') return 'Merchant Support';
    if (path === '/admin/chat') return 'Live Chat';
    if (path === '/admin/ai') return 'AI Governance';
    if (path === '/admin/demo') return 'Demo Data Setup';
    return 'Overview';
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AdminSidebar />
        <main className="flex-1 flex flex-col">
          <header className="h-14 border-b border-border flex items-center px-4 gap-4 bg-card">
            <SidebarTrigger />
            <h1 className="font-semibold text-foreground">{getTitle()}</h1>
          </header>
          <div className="flex-1 p-6 overflow-auto">
            {getContent()}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}
