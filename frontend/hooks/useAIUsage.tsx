'use client';

import { useState, useEffect, useCallback } from 'react';
import { api } from '@/lib/api';
import { PLANS, type PlanId } from '@/lib/planConfig';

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
    used: 0, limit: 0, plan, canUseAI: false,
    remainingRequests: 0, hasAIAccess: false, percentage: 0,
  });
  const [loading, setLoading] = useState(true);

  const fetchUsage = useCallback(async () => {
    if (!storeId) { setLoading(false); return; }

    const planConfig = PLANS[plan];
    const hasAIAccess = planConfig?.features.aiFeatures ?? false;
    const limitRaw = planConfig?.limits.aiRequestsPerMonth ?? 0;
    const isUnlimited = limitRaw === -1;

    if (!hasAIAccess) {
      setUsage({ used: 0, limit: 0, plan, canUseAI: false, remainingRequests: 0, hasAIAccess: false, percentage: 0 });
      setLoading(false);
      return;
    }

    try {
      const data = await api.get<{ used: number }>('/dashboard/ai/usage');
      const used = data.used ?? 0;
      const canUseAI = isUnlimited || (limitRaw > 0 && used < limitRaw);
      const remaining = isUnlimited ? 'unlimited' : Math.max(0, limitRaw - used);
      const percentage = isUnlimited ? 0 : limitRaw > 0 ? Math.min((used / limitRaw) * 100, 100) : 100;
      setUsage({ used, limit: isUnlimited ? 'unlimited' : limitRaw, plan, canUseAI, remainingRequests: remaining, hasAIAccess: true, percentage });
    } catch {
      setUsage({ used: 0, limit: isUnlimited ? 'unlimited' : limitRaw, plan, canUseAI: false, remainingRequests: 0, hasAIAccess: true, percentage: 0 });
    } finally {
      setLoading(false);
    }
  }, [storeId, plan]);

  useEffect(() => { fetchUsage(); }, [fetchUsage]);

  return { usage, loading, refreshUsage: fetchUsage };
}

export function getAILimitForPlan(plan: PlanId): number {
  return PLANS[plan]?.limits.aiRequestsPerMonth ?? 0;
}

export function hasAIAccess(plan: PlanId): boolean {
  return PLANS[plan]?.features.aiFeatures ?? false;
}
