import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { PLANS, PlanId } from '@/lib/planConfig';

interface AIUsage {
  used: number;
  limit: number | 'unlimited';
  plan: PlanId;
  canUseAI: boolean;
  remainingRequests: number | 'unlimited';
  hasAIAccess: boolean;
  percentage: number;
}

export function useAIUsage(storeId: string | undefined, plan: PlanId = 'starter') {
  const [usage, setUsage] = useState<AIUsage>({
    used: 0,
    limit: 0,
    plan,
    canUseAI: false,
    remainingRequests: 0,
    hasAIAccess: false,
    percentage: 0,
  });
  const [loading, setLoading] = useState(true);

  const fetchUsage = useCallback(async () => {
    if (!storeId) {
      setLoading(false);
      return;
    }

    const planConfig = PLANS[plan];
    const hasAIAccess = planConfig?.features.aiFeatures ?? false;
    const limit = planConfig?.limits.aiRequestsPerMonth ?? 0;
    const isUnlimited = limit === -1;

    if (!hasAIAccess) {
      setUsage({
        used: 0,
        limit: 0,
        plan,
        canUseAI: false,
        remainingRequests: 0,
        hasAIAccess: false,
        percentage: 0,
      });
      setLoading(false);
      return;
    }

    const currentMonth = new Date().toISOString().slice(0, 7);

    const { data } = await supabase
      .from('ai_usage')
      .select('requests_used')
      .eq('store_id', storeId)
      .eq('month_year', currentMonth)
      .maybeSingle();

    const used = data?.requests_used ?? 0;
    const canUseAI = isUnlimited || (limit > 0 && used < limit);
    const remaining = isUnlimited ? 'unlimited' : Math.max(0, limit - used);
    const percentage = isUnlimited ? 0 : limit > 0 ? Math.min((used / limit) * 100, 100) : 100;

    setUsage({
      used,
      limit: isUnlimited ? 'unlimited' : limit,
      plan,
      canUseAI,
      remainingRequests: remaining,
      hasAIAccess: true,
      percentage,
    });
    setLoading(false);
  }, [storeId, plan]);

  // Initial fetch + realtime subscription
  useEffect(() => {
    fetchUsage();

    if (!storeId) return;

    // Subscribe to real-time updates for AI usage
    const channel = supabase
      .channel(`ai-usage-realtime-${storeId}`)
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

  const refreshUsage = () => fetchUsage();

  return { usage, loading, refreshUsage };
}

export function getAILimitForPlan(plan: PlanId): number {
  return PLANS[plan]?.limits.aiRequestsPerMonth ?? 0;
}

export function hasAIAccess(plan: PlanId): boolean {
  return PLANS[plan]?.features.aiFeatures ?? false;
}
