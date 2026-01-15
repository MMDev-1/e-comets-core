import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminOverview } from '@/components/admin/AdminOverview';
import { AdminStoreManagement } from '@/components/admin/AdminStoreManagement';
import { AdminActivityLog } from '@/components/admin/AdminActivityLog';
import { SuperAdminPanel } from '@/components/dashboard/SuperAdminPanel';
import { AdminSubscriptions } from '@/components/dashboard/AdminSubscriptions';
import { SubscriptionSettings } from '@/components/dashboard/SubscriptionSettings';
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
    
    if (path === '/admin/roles') {
      return <SuperAdminPanel />;
    }
    if (path === '/admin/stores') {
      return <AdminStoreManagement />;
    }
    if (path === '/admin/subscriptions') {
      return <AdminSubscriptions />;
    }
    if (path === '/admin/activity') {
      return <AdminActivityLog />;
    }
    if (path === '/admin/settings') {
      return <SubscriptionSettings />;
    }
    
    return <AdminOverview />;
  };

  const getTitle = () => {
    const path = location.pathname;
    if (path.includes('/roles')) return 'User Roles Management';
    if (path.includes('/stores')) return 'Store Management';
    if (path.includes('/subscriptions')) return 'Subscriptions';
    if (path.includes('/activity')) return 'Activity Log';
    if (path.includes('/settings')) return 'Platform Settings';
    return 'Admin Dashboard';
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
