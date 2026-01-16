// Plan-based Feature Gating Hook
import { useMemo } from 'react';
import { useSubscription, SubscriptionPlan } from '@/hooks/useSubscription';
import { Store } from '@/hooks/useStore';

export type PlanLevel = SubscriptionPlan;

// Extended feature limits per plan for page builder
const PAGE_BUILDER_LIMITS: Record<PlanLevel, {
  maxSections: number;
  maxVersions: number;
  aiRequestsPerMonth: number;
  advancedSections: boolean;
  customCode: boolean;
}> = {
  starter: {
    maxSections: 10,
    maxVersions: 5,
    aiRequestsPerMonth: 50,
    advancedSections: false,
    customCode: false,
  },
  grow: {
    maxSections: 25,
    maxVersions: 15,
    aiRequestsPerMonth: 200,
    advancedSections: true,
    customCode: true,
  },
  business: {
    maxSections: 50,
    maxVersions: 50,
    aiRequestsPerMonth: 1000,
    advancedSections: true,
    customCode: true,
  },
  enterprise: {
    maxSections: Infinity,
    maxVersions: Infinity,
    aiRequestsPerMonth: Infinity,
    advancedSections: true,
    customCode: true,
  },
};

interface UsePlanGatingReturn {
  plan: PlanLevel;
  limits: typeof PAGE_BUILDER_LIMITS[PlanLevel];
  canAddSection: (currentCount: number) => boolean;
  canSaveVersion: (currentCount: number) => boolean;
  getUpgradeMessage: (feature: string) => string;
  isFeatureLocked: (requiredPlan: PlanLevel) => boolean;
}

export function usePlanGating(store: Store | null): UsePlanGatingReturn {
  const subscriptionInfo = useSubscription(store);

  const plan = subscriptionInfo.plan;
  const limits = PAGE_BUILDER_LIMITS[plan];

  const canAddSection = (currentCount: number): boolean => {
    return currentCount < limits.maxSections;
  };

  const canSaveVersion = (currentCount: number): boolean => {
    return currentCount < limits.maxVersions;
  };

  const getUpgradeMessage = subscriptionInfo.getUpgradeMessage;

  const isFeatureLocked = (requiredPlan: PlanLevel): boolean => {
    const planOrder: PlanLevel[] = ['starter', 'grow', 'business', 'enterprise'];
    const currentIndex = planOrder.indexOf(plan);
    const requiredIndex = planOrder.indexOf(requiredPlan);
    return currentIndex < requiredIndex;
  };

  return {
    plan,
    limits,
    canAddSection,
    canSaveVersion,
    getUpgradeMessage,
    isFeatureLocked,
  };
}
