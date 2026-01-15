import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Crown, Lock, Sparkles, ArrowRight, Zap } from 'lucide-react';
import { SubscriptionPlan, getPlanName, getPlanPrice } from '@/hooks/useSubscription';

interface UpgradePromptProps {
  feature: string;
  currentPlan: SubscriptionPlan;
  requiredPlan?: SubscriptionPlan;
  variant?: 'card' | 'alert' | 'inline' | 'modal';
  showPricing?: boolean;
}

export function UpgradePrompt({ 
  feature, 
  currentPlan, 
  requiredPlan = 'grow',
  variant = 'card',
  showPricing = true 
}: UpgradePromptProps) {
  const nextPlan = getNextPlan(currentPlan, requiredPlan);

  if (variant === 'alert') {
    return (
      <Alert className="border-amber-500 bg-amber-50 dark:bg-amber-950/20">
        <Lock className="h-4 w-4 text-amber-600" />
        <AlertTitle className="text-amber-800 dark:text-amber-200">Feature Locked</AlertTitle>
        <AlertDescription className="text-amber-700 dark:text-amber-300">
          {feature} requires {getPlanName(nextPlan)} plan or higher.{' '}
          <Link to="/dashboard/subscription" className="font-medium underline">
            Upgrade now
          </Link>
        </AlertDescription>
      </Alert>
    );
  }

  if (variant === 'inline') {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Lock className="h-4 w-4" />
        <span>{feature} requires</span>
        <Badge variant="secondary">{getPlanName(nextPlan)}</Badge>
        <Link to="/dashboard/subscription" className="text-primary hover:underline">
          Upgrade
        </Link>
      </div>
    );
  }

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
            <Crown className="h-5 w-5 text-primary" />
          </div>
          <div>
            <CardTitle className="text-lg">Upgrade to Unlock</CardTitle>
            <CardDescription>{feature}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between p-3 rounded-lg bg-background border">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="font-medium">{getPlanName(nextPlan)} Plan</span>
          </div>
          {showPricing && (
            <span className="font-bold text-primary">{getPlanPrice(nextPlan)}</span>
          )}
        </div>
        
        <ul className="space-y-2 text-sm">
          {getNextPlanFeatures(nextPlan).map((f, i) => (
            <li key={i} className="flex items-center gap-2">
              <Zap className="h-3 w-3 text-primary" />
              <span>{f}</span>
            </li>
          ))}
        </ul>

        <Button asChild className="w-full">
          <Link to="/dashboard/subscription">
            Upgrade Now
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}

function getNextPlan(current: SubscriptionPlan, required: SubscriptionPlan): SubscriptionPlan {
  const planOrder: SubscriptionPlan[] = ['starter', 'grow', 'business', 'enterprise'];
  const currentIndex = planOrder.indexOf(current);
  const requiredIndex = planOrder.indexOf(required);
  
  if (requiredIndex > currentIndex) return required;
  if (currentIndex < planOrder.length - 1) return planOrder[currentIndex + 1];
  return 'enterprise';
}

function getNextPlanFeatures(plan: SubscriptionPlan): string[] {
  switch (plan) {
    case 'grow':
      return [
        'Unlimited products',
        'All 7 themes',
        'AI content generation',
        'Custom domain',
        'Priority support',
      ];
    case 'business':
      return [
        'Up to 10 stores',
        'White label branding',
        'API access',
        'Dedicated support',
        'Custom development',
      ];
    case 'enterprise':
      return [
        'Unlimited stores',
        'Custom features',
        'SLA guarantee',
        'Account manager',
        'On-premise option',
      ];
    default:
      return ['Unlock more features'];
  }
}

interface FeatureGateProps {
  children: React.ReactNode;
  isAllowed: boolean;
  feature: string;
  currentPlan: SubscriptionPlan;
  requiredPlan?: SubscriptionPlan;
  fallback?: React.ReactNode;
}

export function FeatureGate({ 
  children, 
  isAllowed, 
  feature, 
  currentPlan,
  requiredPlan = 'grow',
  fallback 
}: FeatureGateProps) {
  if (isAllowed) return <>{children}</>;
  
  if (fallback) return <>{fallback}</>;
  
  return (
    <UpgradePrompt 
      feature={feature} 
      currentPlan={currentPlan}
      requiredPlan={requiredPlan}
    />
  );
}

interface TrialExpiredOverlayProps {
  show: boolean;
}

export function TrialExpiredOverlay({ show }: TrialExpiredOverlayProps) {
  if (!show) return null;

  return (
    <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
      <Card className="max-w-md w-full">
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mb-4">
            <Lock className="h-8 w-8 text-destructive" />
          </div>
          <CardTitle>Trial Expired</CardTitle>
          <CardDescription>
            Your 7-day trial has ended. Subscribe to continue using your store.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 border rounded-lg text-center">
              <p className="font-semibold">Starter</p>
              <p className="text-primary font-bold">$29/mo</p>
            </div>
            <div className="p-3 border-2 border-primary rounded-lg text-center bg-primary/5">
              <p className="font-semibold">Grow</p>
              <p className="text-primary font-bold">$79/mo</p>
            </div>
          </div>
          <Button asChild className="w-full">
            <Link to="/dashboard/subscription">
              Subscribe Now
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
