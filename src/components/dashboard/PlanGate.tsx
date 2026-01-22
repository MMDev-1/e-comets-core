// Plan Gate Component - Shows lock or upgrade prompt for features not in current plan
import { ReactNode } from 'react';
import { useStore } from '@/hooks/useStore';
import { useSubscription, SubscriptionPlan } from '@/hooks/useSubscription';
import { PlanConfig, PLANS, PLAN_ORDER } from '@/lib/planConfig';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Lock, Crown, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface PlanGateProps {
  /** The feature key from PlanConfig.features */
  feature: keyof PlanConfig['features'];
  /** Children to render if feature is available */
  children: ReactNode;
  /** Optional custom fallback UI */
  fallback?: ReactNode;
  /** If true, shows a compact inline lock instead of full card */
  inline?: boolean;
  /** Custom title for the lock message */
  title?: string;
  /** Custom description for the lock message */
  description?: string;
}

export function PlanGate({ 
  feature, 
  children, 
  fallback,
  inline = false,
  title,
  description 
}: PlanGateProps) {
  const navigate = useNavigate();
  const { store } = useStore();
  const subscription = useSubscription(store);

  const hasAccess = subscription.canAccessFeature(feature);

  if (hasAccess) {
    return <>{children}</>;
  }

  // Find required plan
  const requiredPlan = subscription.getRequiredPlan(feature);
  const requiredPlanConfig = PLANS[requiredPlan];
  const featureDisplayName = getFeatureDisplayName(feature);

  // Custom fallback
  if (fallback) {
    return <>{fallback}</>;
  }

  // Inline lock (for smaller elements)
  if (inline) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/50 border border-dashed border-muted-foreground/30">
        <Lock className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm text-muted-foreground">
          {title || `Upgrade to ${requiredPlanConfig.name} to unlock`}
        </span>
        <Button 
          size="sm" 
          variant="outline" 
          className="ml-auto h-7 text-xs"
          onClick={() => navigate('/dashboard/subscription')}
        >
          Upgrade
        </Button>
      </div>
    );
  }

  // Full card lock (default)
  return (
    <Card className="border-dashed border-muted-foreground/30 bg-muted/20">
      <CardHeader className="text-center pb-2">
        <div className="mx-auto h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-2">
          <Lock className="h-6 w-6 text-primary" />
        </div>
        <CardTitle className="text-lg">
          {title || `${featureDisplayName} Locked`}
        </CardTitle>
        <CardDescription>
          {description || `This feature requires the ${requiredPlanConfig.name} plan or higher.`}
        </CardDescription>
      </CardHeader>
      <CardContent className="text-center">
        <Button onClick={() => navigate('/dashboard/subscription')}>
          <Crown className="h-4 w-4 mr-2" />
          Upgrade to {requiredPlanConfig.name}
          <ArrowRight className="h-4 w-4 ml-2" />
        </Button>
      </CardContent>
    </Card>
  );
}

// Limit Gate - for numeric limits (products, staff, etc.)
interface LimitGateProps {
  /** The limit key from PlanConfig.limits */
  limitKey: keyof PlanConfig['limits'];
  /** Current usage count */
  currentCount: number;
  /** Children to render if within limit */
  children: ReactNode;
  /** Custom message when limit is reached */
  limitMessage?: string;
}

export function LimitGate({ limitKey, currentCount, children, limitMessage }: LimitGateProps) {
  const navigate = useNavigate();
  const { store } = useStore();
  const subscription = useSubscription(store);

  const limit = subscription.limits[limitKey];
  const isWithinLimit = limit === -1 || currentCount < limit;

  if (isWithinLimit) {
    return <>{children}</>;
  }

  return (
    <div className="flex items-center gap-3 p-4 rounded-lg bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800">
      <Lock className="h-5 w-5 text-amber-600" />
      <div className="flex-1">
        <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
          {limitMessage || `You've reached your ${getLimitDisplayName(limitKey)} limit (${limit})`}
        </p>
        <p className="text-xs text-amber-600 dark:text-amber-400">
          Upgrade your plan to add more.
        </p>
      </div>
      <Button 
        size="sm" 
        variant="outline" 
        className="border-amber-300 text-amber-700 hover:bg-amber-100 dark:border-amber-700 dark:text-amber-300"
        onClick={() => navigate('/dashboard/subscription')}
      >
        Upgrade
      </Button>
    </div>
  );
}

// Lock Badge - small indicator for locked features in menus
interface LockBadgeProps {
  feature: keyof PlanConfig['features'];
  className?: string;
}

export function LockBadge({ feature, className }: LockBadgeProps) {
  const { store } = useStore();
  const subscription = useSubscription(store);

  if (subscription.canAccessFeature(feature)) {
    return null;
  }

  return (
    <Lock className={cn("h-3 w-3 text-muted-foreground/50", className)} />
  );
}

// Usage Display - shows current usage vs limit
interface UsageDisplayProps {
  limitKey: keyof PlanConfig['limits'];
  currentCount: number;
  label?: string;
  showUpgrade?: boolean;
}

export function UsageDisplay({ limitKey, currentCount, label, showUpgrade = true }: UsageDisplayProps) {
  const navigate = useNavigate();
  const { store } = useStore();
  const subscription = useSubscription(store);

  const limit = subscription.limits[limitKey];
  const isUnlimited = limit === -1;
  const percentage = isUnlimited ? 0 : (currentCount / limit) * 100;
  const isNearLimit = percentage >= 80;
  const isAtLimit = percentage >= 100;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">{label || getLimitDisplayName(limitKey)}</span>
        <span className={cn(
          "font-medium",
          isAtLimit && "text-destructive",
          isNearLimit && !isAtLimit && "text-amber-600"
        )}>
          {currentCount} / {isUnlimited ? '∞' : limit}
        </span>
      </div>
      {!isUnlimited && (
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <div 
            className={cn(
              "h-full transition-all rounded-full",
              isAtLimit ? "bg-destructive" : isNearLimit ? "bg-amber-500" : "bg-primary"
            )}
            style={{ width: `${Math.min(percentage, 100)}%` }}
          />
        </div>
      )}
      {isAtLimit && showUpgrade && (
        <Button 
          size="sm" 
          variant="outline" 
          className="w-full mt-2"
          onClick={() => navigate('/dashboard/subscription')}
        >
          <Crown className="h-3 w-3 mr-2" />
          Upgrade for more
        </Button>
      )}
    </div>
  );
}

// Helper functions
function getFeatureDisplayName(feature: keyof PlanConfig['features']): string {
  const names: Record<string, string> = {
    allThemes: 'All Themes',
    basicAnalytics: 'Analytics',
    emailSupport: 'Email Support',
    unlimitedProducts: 'Unlimited Products',
    productVariants: 'Product Variants',
    inventoryTracking: 'Inventory Tracking',
    catalogPriceRules: 'Catalog Price Rules',
    bulkImport: 'Bulk Import',
    promoBanners: 'Promo Banners',
    discountCodes: 'Discount Codes',
    newsletter: 'Newsletter',
    seoTools: 'SEO Tools',
    facebookPixel: 'Facebook Pixel',
    aiFeatures: 'AI Features',
    customDomain: 'Custom Domain',
    whiteLabel: 'White Label',
    apiAccess: 'API Access',
    advancedPageBuilder: 'Advanced Page Builder',
    staffAccess: 'Staff Access',
    webhooks: 'Webhooks',
    prioritySupport: 'Priority Support',
    dedicatedManager: 'Dedicated Manager',
    slaGuarantee: 'SLA Guarantee',
  };
  return names[feature] || feature;
}

function getLimitDisplayName(limitKey: keyof PlanConfig['limits']): string {
  const names: Record<string, string> = {
    stores: 'stores',
    products: 'products',
    staff: 'staff members',
    aiRequestsPerMonth: 'AI requests',
    pageBuilderSections: 'page sections',
    savedVersions: 'saved versions',
  };
  return names[limitKey] || limitKey;
}
