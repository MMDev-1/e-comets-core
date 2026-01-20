import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useStore } from '@/hooks/useStore';
import { useSubscription, getPlanName } from '@/hooks/useSubscription';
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
  useSidebar,
} from '@/components/ui/sidebar';
import { NavLink } from '@/components/NavLink';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Users, 
  Tag,
  Palette,
  LogOut,
  Store,
  BarChart3,
  FolderTree,
  Percent,
  BadgeCheck,
  Boxes,
  FileText,
  Mail,
  Image,
  CreditCard,
  Truck,
  Bell,
  Crown,
  Clock,
  Globe,
  Megaphone,
  Settings,
  ExternalLink,
  Activity,
  Webhook,
  Blocks
} from 'lucide-react';
import ecometsLogo from '@/assets/ecomets-logo.jpeg';

// Core store operations
const coreMenuItems = [
  { title: 'Overview', url: '/dashboard', icon: LayoutDashboard },
  { title: 'Orders', url: '/dashboard/orders', icon: ShoppingCart },
  { title: 'Products', url: '/dashboard/products', icon: Package },
  { title: 'Categories', url: '/dashboard/categories', icon: FolderTree },
  { title: 'Inventory', url: '/dashboard/inventory', icon: Boxes },
  { title: 'Customers', url: '/dashboard/customers', icon: Users },
];

// Marketing & promotions
const marketingMenuItems = [
  { title: 'Discounts', url: '/dashboard/discounts', icon: Tag },
  { title: 'Price Rules', url: '/dashboard/price-rules', icon: Percent },
  { title: 'Labels', url: '/dashboard/labels', icon: BadgeCheck },
  { title: 'Banners', url: '/dashboard/banners', icon: Image },
  { title: 'Newsletter', url: '/dashboard/newsletter', icon: Mail },
];

// Store configuration
const settingsMenuItems = [
  { title: 'Settings', url: '/dashboard/store', icon: Store },
  { title: 'Themes', url: '/dashboard/themes', icon: Palette },
  { title: 'Page Builder', url: '/dashboard/page-builder', icon: Blocks },
  { title: 'Pages', url: '/dashboard/pages', icon: FileText },
  { title: 'Shipping', url: '/dashboard/shipping', icon: Truck },
  { title: 'Payments', url: '/dashboard/payments', icon: CreditCard },
  { title: 'Notifications', url: '/dashboard/notifications', icon: Bell },
  { title: 'Staff', url: '/dashboard/staff', icon: Users },
  { title: 'Domain', url: '/dashboard/domain', icon: Globe },
];

// Subscription Badge Component
function SubscriptionBadge({ collapsed }: { collapsed: boolean }) {
  const { store } = useStore();
  const subscription = useSubscription(store);

  const getPlanBadgeColor = () => {
    switch (subscription.plan) {
      case 'enterprise': return 'bg-gradient-to-r from-purple-500 to-pink-500 text-white border-0';
      case 'business': return 'bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0';
      case 'grow': return 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white border-0';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  if (collapsed) {
    return (
      <Link to="/dashboard/subscription" className="mt-2">
        <div className={`h-6 w-6 rounded-full flex items-center justify-center ${getPlanBadgeColor()}`} title={`${getPlanName(subscription.plan)} Plan`}>
          {subscription.isTrial ? <Clock className="h-3 w-3" /> : <Crown className="h-3 w-3" />}
        </div>
      </Link>
    );
  }

  return (
    <Link to="/dashboard/subscription" className="mt-3 block">
      <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${subscription.isTrial ? 'bg-amber-100 dark:bg-amber-900/30' : 'bg-muted/50'} hover:bg-muted transition-colors`}>
        <div className={`h-6 w-6 rounded-full flex items-center justify-center ${getPlanBadgeColor()}`}>
          {subscription.isTrial ? <Clock className="h-3 w-3" /> : <Crown className="h-3 w-3" />}
        </div>
        <div className="flex flex-col">
          <span className="text-xs font-medium text-sidebar-foreground">
            {getPlanName(subscription.plan)} Plan
          </span>
          {subscription.isTrial && subscription.daysLeft !== null && (
            <span className="text-[10px] text-amber-600 dark:text-amber-400">
              {subscription.daysLeft} days left in trial
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

export function DashboardSidebar() {
  const { signOut, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-3">
          <img 
            src={ecometsLogo} 
            alt="E-COMETS" 
            className="h-8 w-8 rounded-md object-cover"
          />
          {!collapsed && (
            <div className="flex flex-col">
              <span className="font-semibold text-sidebar-foreground text-sm">E-COMETS</span>
              <span className="text-xs text-sidebar-foreground/60">Merchant</span>
            </div>
          )}
        </div>
        <SubscriptionBadge collapsed={collapsed} />
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs uppercase tracking-wider text-sidebar-foreground/50">Store</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {coreMenuItems.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton 
                    asChild
                    isActive={location.pathname === item.url}
                    tooltip={item.title}
                  >
                    <NavLink 
                      to={item.url} 
                      end={item.url === '/dashboard'}
                      className="flex items-center gap-3"
                      activeClassName="bg-sidebar-accent text-sidebar-accent-foreground"
                    >
                      <item.icon className="h-4 w-4 text-muted-foreground" />
                      <span>{item.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="text-xs uppercase tracking-wider text-sidebar-foreground/50">Marketing</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {marketingMenuItems.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton 
                    asChild
                    isActive={location.pathname === item.url}
                    tooltip={item.title}
                  >
                    <NavLink 
                      to={item.url}
                      className="flex items-center gap-3"
                      activeClassName="bg-sidebar-accent text-sidebar-accent-foreground"
                    >
                      <item.icon className="h-4 w-4 text-muted-foreground" />
                      <span>{item.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="text-xs uppercase tracking-wider text-sidebar-foreground/50">Settings</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {settingsMenuItems.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton 
                    asChild
                    isActive={location.pathname === item.url}
                    tooltip={item.title}
                  >
                    <NavLink 
                      to={item.url}
                      className="flex items-center gap-3"
                      activeClassName="bg-sidebar-accent text-sidebar-accent-foreground"
                    >
                      <item.icon className="h-4 w-4 text-muted-foreground" />
                      <span>{item.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="text-xs uppercase tracking-wider text-sidebar-foreground/50">Insights</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton 
                  asChild
                  isActive={location.pathname === '/dashboard/analytics'}
                  tooltip="Analytics"
                >
                  <NavLink 
                    to="/dashboard/analytics"
                    className="flex items-center gap-3"
                    activeClassName="bg-sidebar-accent text-sidebar-accent-foreground"
                  >
                    <BarChart3 className="h-4 w-4 text-muted-foreground" />
                    <span>Analytics</span>
                  </NavLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton 
                  asChild
                  isActive={location.pathname === '/dashboard/activity'}
                  tooltip="Activity Log"
                >
                  <NavLink 
                    to="/dashboard/activity"
                    className="flex items-center gap-3"
                    activeClassName="bg-sidebar-accent text-sidebar-accent-foreground"
                  >
                    <Activity className="h-4 w-4 text-muted-foreground" />
                    <span>Activity</span>
                  </NavLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton 
                  asChild
                  isActive={location.pathname === '/dashboard/webhooks'}
                  tooltip="Webhooks"
                >
                  <NavLink 
                    to="/dashboard/webhooks"
                    className="flex items-center gap-3"
                    activeClassName="bg-sidebar-accent text-sidebar-accent-foreground"
                  >
                    <Webhook className="h-4 w-4 text-muted-foreground" />
                    <span>Webhooks</span>
                  </NavLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton 
                  asChild
                  isActive={location.pathname === '/dashboard/subscription'}
                  tooltip="Subscription"
                >
                  <NavLink 
                    to="/dashboard/subscription"
                    className="flex items-center gap-3"
                    activeClassName="bg-sidebar-accent text-sidebar-accent-foreground"
                  >
                    <Crown className="h-4 w-4 text-muted-foreground" />
                    <span>Subscription</span>
                  </NavLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4">
        {!collapsed && user && (
          <div className="mb-3 px-2">
            <p className="text-xs text-sidebar-foreground/60 truncate">{user.email}</p>
          </div>
        )}
        <Button 
          variant="ghost" 
          size={collapsed ? "icon" : "default"}
          onClick={handleSignOut}
          className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent"
        >
          <LogOut className="h-4 w-4 text-muted-foreground" />
          {!collapsed && <span className="ml-2">Sign Out</span>}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
