// AI Usage Indicator Component
import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Sparkles, Zap, AlertTriangle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { PLANS, PlanId } from '@/lib/planConfig';
import { cn } from '@/lib/utils';

interface AIUsageIndicatorProps {
  storeId: string | undefined;
  plan: PlanId;
  compact?: boolean;
}

interface AIUsage {
  used: number;
  limit: number;
  percentage: number;
  isUnlimited: boolean;
}

export function AIUsageIndicator({ storeId, plan, compact = false }: AIUsageIndicatorProps) {
  const [usage, setUsage] = useState<AIUsage>({
    used: 0,
    limit: 0,
    percentage: 0,
    isUnlimited: false,
  });
  const [loading, setLoading] = useState(true);

  const fetchUsage = useCallback(async () => {
    if (!storeId) {
      setLoading(false);
      return;
    }

    const currentMonth = new Date().toISOString().slice(0, 7);
    const planConfig = PLANS[plan];
    const limit = planConfig?.limits.aiRequestsPerMonth ?? 0;
    const isUnlimited = limit === -1;

    const { data } = await (supabase as any)
      .from('ai_usage')
      .select('requests_used')
      .eq('store_id', storeId)
      .eq('month_year', currentMonth)
      .maybeSingle();

    const used = data?.requests_used ?? 0;
    const percentage = isUnlimited ? 0 : limit > 0 ? Math.min((used / limit) * 100, 100) : 100;

    setUsage({
      used,
      limit: isUnlimited ? -1 : limit,
      percentage,
      isUnlimited,
    });
    setLoading(false);
  }, [storeId, plan]);

  useEffect(() => {
    fetchUsage();

    // Subscribe to real-time updates
    if (!storeId) return;

    const channel = supabase
      .channel(`ai-usage-${storeId}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'ai_usage',
        filter: `store_id=eq.${storeId}`,
      }, () => {
        fetchUsage();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchUsage, storeId]);

  // Check if AI is available for this plan
  const hasAIAccess = PLANS[plan]?.features.aiFeatures ?? false;
  const isLowCredits = usage.percentage >= 80 && !usage.isUnlimited;
  const isOutOfCredits = usage.percentage >= 100 && !usage.isUnlimited;

  if (!hasAIAccess) {
    return null;
  }

  if (compact) {
    return (
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className={cn(
              "h-8 gap-1.5",
              isOutOfCredits && "text-destructive",
              isLowCredits && !isOutOfCredits && "text-amber-500"
            )}
          >
            <Sparkles className="h-3.5 w-3.5" />
            {loading ? (
              <span className="text-xs">...</span>
            ) : usage.isUnlimited ? (
              <Badge variant="outline" className="text-[10px] px-1 py-0 h-4">
                <Zap className="h-2.5 w-2.5 mr-0.5" />
                Unlimited
              </Badge>
            ) : (
              <span className="text-xs font-medium">
                {usage.used}/{usage.limit}
              </span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-64 p-4" align="end">
          <AIUsageDetails usage={usage} plan={plan} onRefresh={fetchUsage} />
        </PopoverContent>
      </Popover>
    );
  }

  return (
    <div className="p-4 rounded-lg border bg-card">
      <AIUsageDetails usage={usage} plan={plan} onRefresh={fetchUsage} />
    </div>
  );
}

function AIUsageDetails({ 
  usage, 
  plan, 
  onRefresh 
}: { 
  usage: AIUsage; 
  plan: PlanId; 
  onRefresh: () => void;
}) {
  const isLowCredits = usage.percentage >= 80 && !usage.isUnlimited;
  const isOutOfCredits = usage.percentage >= 100 && !usage.isUnlimited;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          <span className="font-medium text-sm">AI Credits</span>
        </div>
        <Badge variant="outline" className="text-xs capitalize">
          {plan}
        </Badge>
      </div>

      {usage.isUnlimited ? (
        <div className="flex items-center gap-2 py-2">
          <Zap className="h-5 w-5 text-primary" />
          <div>
            <p className="font-medium text-sm">Unlimited Usage</p>
            <p className="text-xs text-muted-foreground">
              {usage.used} requests this month
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="space-y-1.5">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Used this month</span>
              <span className={cn(
                "font-medium",
                isOutOfCredits && "text-destructive",
                isLowCredits && !isOutOfCredits && "text-amber-500"
              )}>
                {usage.used} / {usage.limit}
              </span>
            </div>
            <Progress 
              value={usage.percentage} 
              className={cn(
                "h-2",
                isOutOfCredits && "[&>div]:bg-destructive",
                isLowCredits && !isOutOfCredits && "[&>div]:bg-amber-500"
              )}
            />
          </div>

          {isLowCredits && (
            <div className={cn(
              "flex items-start gap-2 p-2 rounded-md text-xs",
              isOutOfCredits 
                ? "bg-destructive/10 text-destructive" 
                : "bg-amber-500/10 text-amber-600"
            )}>
              <AlertTriangle className="h-4 w-4 flex-shrink-0 mt-0.5" />
              <div>
                {isOutOfCredits ? (
                  <p>You've used all your AI credits this month. Upgrade your plan or wait for next month.</p>
                ) : (
                  <p>You're running low on AI credits. Consider upgrading your plan.</p>
                )}
              </div>
            </div>
          )}
        </>
      )}

      <div className="pt-2 border-t text-xs text-muted-foreground">
        <p>Credits reset at the start of each month.</p>
      </div>
    </div>
  );
}

// Export hook for checking AI availability
export function useAIAvailability(storeId: string | undefined, plan: PlanId) {
  const [canUseAI, setCanUseAI] = useState(false);
  const [loading, setLoading] = useState(true);
  const [remainingCredits, setRemainingCredits] = useState<number | 'unlimited'>(0);

  useEffect(() => {
    async function checkAvailability() {
      if (!storeId) {
        setLoading(false);
        return;
      }

      const planConfig = PLANS[plan];
      if (!planConfig?.features.aiFeatures) {
        setCanUseAI(false);
        setRemainingCredits(0);
        setLoading(false);
        return;
      }

      const limit = planConfig.limits.aiRequestsPerMonth;
      if (limit === -1) {
        setCanUseAI(true);
        setRemainingCredits('unlimited');
        setLoading(false);
        return;
      }

      const currentMonth = new Date().toISOString().slice(0, 7);
      const { data } = await (supabase as any)
        .from('ai_usage')
        .select('requests_used')
        .eq('store_id', storeId)
        .eq('month_year', currentMonth)
        .maybeSingle();

      const used = data?.requests_used ?? 0;
      const remaining = Math.max(0, limit - used);
      
      setCanUseAI(remaining > 0);
      setRemainingCredits(remaining);
      setLoading(false);
    }

    checkAvailability();
  }, [storeId, plan]);

  return { canUseAI, loading, remainingCredits };
}
