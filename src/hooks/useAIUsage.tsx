import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface AIUsage {
  used: number;
  limit: number | 'unlimited';
  plan: string;
  canUseAI: boolean;
  remainingRequests: number | 'unlimited';
}

interface AILimits {
  [key: string]: number;
}

const AI_LIMITS: AILimits = {
  starter: 0,
  grow: 50,
  business: 200,
  enterprise: -1,
};

export function useAIUsage(storeId: string | undefined, plan: string = 'starter') {
  const [usage, setUsage] = useState<AIUsage>({
    used: 0,
    limit: AI_LIMITS[plan] ?? 0,
    plan,
    canUseAI: false,
    remainingRequests: 0,
  });
  const [loading, setLoading] = useState(true);

  const fetchUsage = useCallback(async () => {
    if (!storeId) {
      setLoading(false);
      return;
    }

    const currentMonth = new Date().toISOString().slice(0, 7);
    const limit = AI_LIMITS[plan] ?? 0;

    const { data } = await (supabase as any)
      .from('ai_usage')
      .select('requests_used')
      .eq('store_id', storeId)
      .eq('month_year', currentMonth)
      .maybeSingle();

    const used = data?.requests_used ?? 0;
    const canUseAI = limit === -1 || (limit > 0 && used < limit);
    const remaining = limit === -1 ? 'unlimited' : Math.max(0, limit - used);

    setUsage({
      used,
      limit: limit === -1 ? 'unlimited' : limit,
      plan,
      canUseAI,
      remainingRequests: remaining,
    });
    setLoading(false);
  }, [storeId, plan]);

  useEffect(() => {
    fetchUsage();
  }, [fetchUsage]);

  const refreshUsage = () => fetchUsage();

  return { usage, loading, refreshUsage };
}

export function getAILimitForPlan(plan: string): number {
  return AI_LIMITS[plan] ?? 0;
}
