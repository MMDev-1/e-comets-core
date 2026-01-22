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
}

export function useAIUsage(storeId: string | undefined, plan: PlanId = 'starter') {
  const [usage, setUsage] = useState<AIUsage>({
    used: 0,
    limit: 0,
    plan,
    canUseAI: false,
    remainingRequests: 0,
    hasAIAccess: false,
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
      });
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
    const canUseAI = isUnlimited || (limit > 0 && used < limit);
    const remaining = isUnlimited ? 'unlimited' : Math.max(0, limit - used);

    setUsage({
      used,
      limit: isUnlimited ? 'unlimited' : limit,
      plan,
      canUseAI,
      remainingRequests: remaining,
      hasAIAccess: true,
    });
    setLoading(false);
  }, [storeId, plan]);

  useEffect(() => {
    fetchUsage();
  }, [fetchUsage]);

  const refreshUsage = () => fetchUsage();

  return { usage, loading, refreshUsage };
}

export function getAILimitForPlan(plan: PlanId): number {
  return PLANS[plan]?.limits.aiRequestsPerMonth ?? 0;
}

export function hasAIAccess(plan: PlanId): boolean {
  return PLANS[plan]?.features.aiFeatures ?? false;
}
