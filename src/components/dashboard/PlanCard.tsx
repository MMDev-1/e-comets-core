// Unified Plan Card Component - Reusable across the system
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Check, Crown, Sparkles, Zap, Building2 } from 'lucide-react';
import { PLANS, PlanId } from '@/lib/planConfig';
import { cn } from '@/lib/utils';

interface PlanCardProps {
  planId: PlanId;
  isCurrentPlan?: boolean;
  onSelect?: (planId: PlanId) => void;
  disabled?: boolean;
  showButton?: boolean;
  compact?: boolean;
  className?: string;
}

const PLAN_ICONS: Record<PlanId, React.ReactNode> = {
  starter: <Zap className="h-5 w-5" />,
  grow: <Sparkles className="h-5 w-5" />,
  business: <Crown className="h-5 w-5" />,
  enterprise: <Building2 className="h-5 w-5" />,
};

const PLAN_COLORS: Record<PlanId, string> = {
  starter: 'from-slate-500 to-slate-600',
  grow: 'from-emerald-500 to-teal-600',
  business: 'from-amber-500 to-orange-600',
  enterprise: 'from-purple-500 to-indigo-600',
};

export function PlanCard({ 
  planId, 
  isCurrentPlan, 
  onSelect, 
  disabled,
  showButton = true,
  compact = false,
  className 
}: PlanCardProps) {
  const plan = PLANS[planId];
  
  if (!plan) return null;
  
  const features = plan.standoutFeatures || [];

  return (
    <div 
      onClick={() => !disabled && !isCurrentPlan && onSelect?.(planId)}
      className={cn(
        "relative rounded-xl border-2 transition-all",
        isCurrentPlan 
          ? "border-primary bg-primary/5 ring-2 ring-primary/20" 
          : "border-border hover:border-primary/50 hover:shadow-md cursor-pointer",
        disabled && "opacity-50 cursor-not-allowed",
        plan.popular && !isCurrentPlan && "border-primary/50",
        compact ? "p-4" : "p-5",
        className
      )}
    >
      {/* Popular Badge */}
      {plan.popular && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <Badge className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-sm">
            Most Popular
          </Badge>
        </div>
      )}
      
      {/* Current Plan Badge */}
      {isCurrentPlan && (
        <div className="absolute -top-3 right-4">
          <Badge variant="secondary" className="shadow-sm">
            Current Plan
          </Badge>
        </div>
      )}

      {/* Plan Header */}
      <div className="flex items-start gap-3 mb-4">
        <div className={cn(
          "h-10 w-10 rounded-lg bg-gradient-to-br flex items-center justify-center text-white shrink-0",
          PLAN_COLORS[planId]
        )}>
          {PLAN_ICONS[planId]}
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-lg">{plan.name}</h3>
          <p className="text-sm text-muted-foreground">{plan.description}</p>
        </div>
      </div>

      {/* Price */}
      <div className="mb-4">
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-bold">
            {planId === 'enterprise' ? 'Custom' : `$${plan.price}`}
          </span>
          {planId !== 'enterprise' && (
            <span className="text-muted-foreground">/month</span>
          )}
        </div>
        {planId !== 'enterprise' && (
          <p className="text-xs text-muted-foreground mt-1">
            Billed monthly • Cancel anytime
          </p>
        )}
      </div>

      {/* Features */}
      {!compact && (
        <ul className="space-y-2 mb-4">
          {features.map((feature, i) => (
            <li key={i} className="flex items-start gap-2 text-sm">
              <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      )}

      {/* Action Button */}
      {showButton && !isCurrentPlan && (
        <Button 
          variant={plan.popular ? "default" : "outline"} 
          className="w-full"
          disabled={disabled}
          onClick={(e) => {
            e.stopPropagation();
            onSelect?.(planId);
          }}
        >
          {planId === 'enterprise' ? 'Contact Sales' : `Switch to ${plan.name}`}
        </Button>
      )}
      
      {isCurrentPlan && showButton && (
        <Button variant="secondary" className="w-full" disabled>
          <Check className="h-4 w-4 mr-2" />
          Current Plan
        </Button>
      )}
    </div>
  );
}

// Compact plan display for tables/lists
export function PlanBadge({ planId }: { planId: PlanId }) {
  const colors: Record<PlanId, string> = {
    starter: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    grow: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300',
    business: 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300',
    enterprise: 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300',
  };

  return (
    <Badge className={cn("font-medium", colors[planId])}>
      {PLANS[planId]?.name || planId}
    </Badge>
  );
}

// Status badge for subscriptions
export function SubscriptionStatusBadge({ status }: { status: string }) {
  const config: Record<string, { className: string; label: string }> = {
    active: { className: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300', label: 'Active' },
    trial: { className: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300', label: 'Trial' },
    past_due: { className: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300', label: 'Past Due' },
    canceled: { className: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300', label: 'Canceled' },
    paused: { className: 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300', label: 'Paused' },
  };

  const { className, label } = config[status] || { className: 'bg-muted text-muted-foreground', label: status };
  
  return <Badge className={cn("font-medium", className)}>{label}</Badge>;
}

// Invoice status badge
export function InvoiceStatusBadge({ status }: { status: string }) {
  const config: Record<string, { className: string; label: string }> = {
    paid: { className: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300', label: 'Paid' },
    pending: { className: 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300', label: 'Pending' },
    overdue: { className: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300', label: 'Overdue' },
    canceled: { className: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300', label: 'Canceled' },
  };

  const { className, label } = config[status] || { className: 'bg-muted text-muted-foreground', label: status };
  
  return <Badge className={cn("font-medium", className)}>{label}</Badge>;
}
