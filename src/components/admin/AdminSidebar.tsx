import { useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  CreditCard, 
  Settings,
  LogOut,
  Store,
  BarChart3,
  ShieldCheck,
  Mail,
  UserCheck,
  Brain,
  Activity,
  FileText,
  ChevronDown,
  MessageSquare,
  Database
} from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from '@/components/ui/sidebar';
import { NavLink } from '@/components/NavLink';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useState } from 'react';

const menuGroups = [
  {
    label: 'Dashboard',
    items: [
      { title: 'Overview', url: '/admin', icon: LayoutDashboard },
      { title: 'Activity Log', url: '/admin/activity', icon: Activity },
      { title: 'AI Governance', url: '/admin/ai', icon: Brain },
      { title: 'Demo Data', url: '/admin/demo', icon: Database },
    ],
  },
  {
    label: 'Users & Access',
    items: [
      { title: 'All Users', url: '/admin/users', icon: Users },
      { title: 'Merchants', url: '/admin/merchants', icon: UserCheck },
      { title: 'Access Control', url: '/admin/access', icon: ShieldCheck },
    ],
  },
  {
    label: 'Stores',
    items: [
      { title: 'All Stores', url: '/admin/stores', icon: Store },
      { title: 'Analytics', url: '/admin/analytics', icon: BarChart3 },
    ],
  },
  {
    label: 'Billing',
    items: [
      { title: 'Subscriptions', url: '/admin/subscriptions', icon: CreditCard },
      { title: 'Plan Settings', url: '/admin/settings', icon: Settings },
    ],
  },
  {
    label: 'Support & Marketing',
    items: [
      { title: 'Live Chat', url: '/admin/chat', icon: MessageSquare },
      { title: 'Quick Answers', url: '/admin/support', icon: MessageSquare },
      { title: 'Newsletter', url: '/admin/newsletter', icon: Mail },
      { title: 'Reports', url: '/admin/reports', icon: FileText },
    ],
  },
];

export function AdminSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const currentPath = location.pathname;

  // Track which groups are open
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    menuGroups.forEach(group => {
      const isActive = group.items.some(item => 
        item.url === '/admin' ? currentPath === '/admin' : currentPath.startsWith(item.url)
      );
      initial[group.label] = isActive;
    });
    return initial;
  });

  const toggleGroup = (label: string) => {
    setOpenGroups(prev => ({ ...prev, [label]: !prev[label] }));
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/admin/auth');
  };

  return (
    <Sidebar className="border-r border-border">
      <SidebarHeader className="p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <ShieldCheck className="h-4 w-4 text-primary" />
          </div>
          <div>
            <h2 className="font-semibold text-foreground">Admin Panel</h2>
            <p className="text-xs text-muted-foreground">Platform Management</p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="py-2">
        {menuGroups.map((group) => (
          <Collapsible
            key={group.label}
            open={openGroups[group.label]}
            onOpenChange={() => toggleGroup(group.label)}
          >
            <SidebarGroup>
              <CollapsibleTrigger className="w-full">
                <SidebarGroupLabel className="flex items-center justify-between px-3 py-2 cursor-pointer hover:bg-muted/50 rounded-md mx-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {group.label}
                  </span>
                  <ChevronDown 
                    className={`h-3.5 w-3.5 text-muted-foreground transition-transform duration-200 ${
                      openGroups[group.label] ? 'rotate-180' : ''
                    }`} 
                  />
                </SidebarGroupLabel>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {group.items.map((item) => (
                      <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton asChild>
                          <NavLink 
                            to={item.url} 
                            end={item.url === '/admin'}
                            className="flex items-center gap-2 px-3 py-2 mx-2 rounded-md text-sm text-muted-foreground hover:bg-muted/50 hover:text-foreground transition-colors"
                            activeClassName="bg-primary/10 text-primary font-medium"
                          >
                            <item.icon className="h-4 w-4" />
                            <span>{item.title}</span>
                          </NavLink>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </CollapsibleContent>
            </SidebarGroup>
          </Collapsible>
        ))}
      </SidebarContent>

      <SidebarFooter className="p-4 border-t border-border">
        <Button 
          variant="ghost" 
          className="w-full justify-start gap-2 text-muted-foreground hover:text-foreground"
          onClick={handleSignOut}
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
