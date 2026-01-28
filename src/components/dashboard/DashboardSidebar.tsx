import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useStore } from '@/hooks/useStore';
import { useSubscription, getPlanName } from '@/hooks/useSubscription';
import { PlanConfig, PlanId } from '@/lib/planConfig';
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
import { 
  LayoutDashboard, Package, ShoppingCart, Users, Tag, Palette, LogOut, Store,
  BarChart3, FolderTree, Percent, BadgeCheck, Boxes, FileText, Mail, Image,
  CreditCard, Truck, Bell, Crown, Clock, Globe, Activity, Webhook, Blocks, Lock,
  LucideIcon, Sparkles, ShoppingBasket
} from 'lucide-react';
import ecometsLogo from '@/assets/ecomets-logo.jpeg';
import { AIUsageIndicator } from './AIUsageIndicator';
import { DiscordButton } from './DiscordButton';
import { OnboardingMiniProgress } from './OnboardingChecklist';

interface MenuItem {
  title: string;
  url: string;
  icon: LucideIcon;
  requiredFeature?: keyof PlanConfig['features'];
}

const coreMenuItems: MenuItem[] = [
  { title: 'Overview', url: '/dashboard', icon: LayoutDashboard },
  { title: 'Orders', url: '/dashboard/orders', icon: ShoppingCart },
  { title: 'Products', url: '/dashboard/products', icon: Package },
  { title: 'Categories', url: '/dashboard/categories', icon: FolderTree },
  { title: 'Inventory', url: '/dashboard/inventory', icon: Boxes },
  { title: 'Customers', url: '/dashboard/customers', icon: Users },
];

const marketingMenuItems: MenuItem[] = [
  { title: 'Discounts', url: '/dashboard/discounts', icon: Tag },
  { title: 'Price Rules', url: '/dashboard/price-rules', icon: Percent, requiredFeature: 'catalogPriceRules' },
  { title: 'Labels', url: '/dashboard/labels', icon: BadgeCheck },
  { title: 'Newsletter', url: '/dashboard/newsletter', icon: Mail },
  { title: 'Abandoned Carts', url: '/dashboard/abandoned-carts', icon: ShoppingBasket },
];

const settingsMenuItems: MenuItem[] = [
  { title: 'Settings', url: '/dashboard/store', icon: Store },
  { title: 'Themes', url: '/dashboard/themes', icon: Palette },
  { title: 'Page Builder', url: '/dashboard/page-builder', icon: Blocks },
  { title: 'Pages', url: '/dashboard/pages', icon: FileText },
  { title: 'Shipping', url: '/dashboard/shipping', icon: Truck },
  { title: 'Payments', url: '/dashboard/payments', icon: CreditCard },
  { title: 'Notifications', url: '/dashboard/notifications', icon: Bell },
  { title: 'Staff', url: '/dashboard/staff', icon: Users, requiredFeature: 'staffAccess' },
  { title: 'Domain', url: '/dashboard/domain', icon: Globe, requiredFeature: 'customDomain' },
];

const insightsMenuItems: MenuItem[] = [
  { title: 'Analytics', url: '/dashboard/analytics', icon: BarChart3 },
  { title: 'Activity', url: '/dashboard/activity', icon: Activity },
  { title: 'Webhooks', url: '/dashboard/webhooks', icon: Webhook, requiredFeature: 'webhooks' },
  { title: 'Subscription', url: '/dashboard/subscription', icon: Crown },
];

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
          <span className="text-xs font-medium text-sidebar-foreground">{getPlanName(subscription.plan)} Plan</span>
          {subscription.isTrial && subscription.daysLeft !== null && (
            <span className="text-[10px] text-amber-600 dark:text-amber-400">{subscription.daysLeft} days left</span>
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
  const { store } = useStore();
  const subscription = useSubscription(store);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const renderMenuItem = (item: MenuItem) => {
    const isLocked = item.requiredFeature && !subscription.canAccessFeature(item.requiredFeature);
    return (
      <SidebarMenuItem key={item.url}>
        <SidebarMenuButton asChild isActive={location.pathname === item.url} tooltip={isLocked ? `${item.title} (Upgrade)` : item.title}>
          <NavLink to={item.url} end={item.url === '/dashboard'} className="flex items-center gap-3" activeClassName="bg-sidebar-accent text-sidebar-accent-foreground">
            <item.icon className="h-4 w-4 text-muted-foreground" />
            <span className={isLocked ? "text-muted-foreground/60" : ""}>{item.title}</span>
            {isLocked && <Lock className="h-3 w-3 text-muted-foreground/50 ml-auto" />}
          </NavLink>
        </SidebarMenuButton>
      </SidebarMenuItem>
    );
  };

  const renderGroup = (label: string, items: MenuItem[]) => (
    <SidebarGroup>
      <SidebarGroupLabel className="text-xs uppercase tracking-wider text-sidebar-foreground/50">{label}</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>{items.map(renderMenuItem)}</SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-3">
          <img src={ecometsLogo} alt="E-COMETS" className="h-8 w-8 rounded-md object-cover" />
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
        {renderGroup('Store', coreMenuItems)}
        {renderGroup('Marketing', marketingMenuItems)}
        {renderGroup('Settings', settingsMenuItems)}
        {renderGroup('Insights', insightsMenuItems)}
      </SidebarContent>
      <SidebarFooter className="p-4 space-y-3">
        {/* Onboarding Progress (shows if not complete) */}
        {!collapsed && <OnboardingMiniProgress />}
        
        {/* AI Usage Indicator */}
        <AIUsageIndicator 
          storeId={store?.id} 
          plan={(store?.subscription_plan as PlanId) || 'starter'} 
          compact 
        />
        
        {/* Discord Button */}
        <DiscordButton collapsed={collapsed} />
        
        {!collapsed && user && <div className="px-2"><p className="text-xs text-sidebar-foreground/60 truncate">{user.email}</p></div>}
        <Button variant="ghost" size={collapsed ? "icon" : "default"} onClick={handleSignOut} className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent">
          <LogOut className="h-4 w-4 text-muted-foreground" />
          {!collapsed && <span className="ml-2">Sign Out</span>}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}