// Plan-based Feature Gating Hook - Uses centralized config
import { useSubscription, SubscriptionPlan } from '@/hooks/useSubscription';
import { Store } from '@/hooks/useStore';
import { PLANS, PlanConfig, PLAN_ORDER, isHigherPlan } from '@/lib/planConfig';

export type PlanLevel = SubscriptionPlan;

interface UsePlanGatingReturn {
  plan: PlanLevel;
  planConfig: PlanConfig;
  limits: PlanConfig['limits'];
  features: PlanConfig['features'];
  
  // Limit checks
  canAddSection: (currentCount: number) => boolean;
  canSaveVersion: (currentCount: number) => boolean;
  canAddProduct: (currentCount: number) => boolean;
  canAddStore: (currentCount: number) => boolean;
  canAddStaff: (currentCount: number) => boolean;
  
  // Feature checks
  canUseFeature: (feature: keyof PlanConfig['features']) => boolean;
  isFeatureLocked: (requiredPlan: PlanLevel) => boolean;
  isPremiumSection: () => boolean;
  
  // Upgrade helpers
  getUpgradeMessage: (feature: string) => string;
  getRequiredPlanForFeature: (feature: keyof PlanConfig['features']) => PlanLevel;
}

export function usePlanGating(store: Store | null): UsePlanGatingReturn {
  const subscription = useSubscription(store);

  const plan = subscription.plan;
  const planConfig = subscription.planConfig;
  const limits = planConfig.limits;
  const features = planConfig.features;

  const canAddSection = (currentCount: number): boolean => {
    if (limits.pageBuilderSections === -1) return true;
    return currentCount < limits.pageBuilderSections;
  };

  const canSaveVersion = (currentCount: number): boolean => {
    if (limits.savedVersions === -1) return true;
    return currentCount < limits.savedVersions;
  };

  const canAddProduct = (currentCount: number): boolean => {
    if (limits.products === -1) return true;
    return currentCount < limits.products;
  };

  const canAddStore = (currentCount: number): boolean => {
    if (limits.stores === -1) return true;
    return currentCount < limits.stores;
  };

  const canAddStaff = (currentCount: number): boolean => {
    if (limits.staff === -1) return true;
    return currentCount < limits.staff;
  };

  const canUseFeature = (feature: keyof PlanConfig['features']): boolean => {
    return features[feature] ?? false;
  };

  const isFeatureLocked = (requiredPlan: PlanLevel): boolean => {
    return isHigherPlan(requiredPlan, plan);
  };

  const isPremiumSection = (): boolean => {
    return !features.advancedPageBuilder;
  };

  const getUpgradeMessage = (feature: string): string => {
    const currentIndex = PLAN_ORDER.indexOf(plan);
    if (currentIndex >= PLAN_ORDER.length - 1) {
      return 'You have access to all features';
    }
    const nextPlan = PLANS[PLAN_ORDER[currentIndex + 1]];
    return `Upgrade to ${nextPlan.name} (${nextPlan.priceLabel}) to unlock ${feature}`;
  };

  const getRequiredPlanForFeature = (feature: keyof PlanConfig['features']): PlanLevel => {
    for (const planId of PLAN_ORDER) {
      if (PLANS[planId].features[feature]) {
        return planId;
      }
    }
    return 'enterprise';
  };

  return {
    plan,
    planConfig,
    limits,
    features,
    canAddSection,
    canSaveVersion,
    canAddProduct,
    canAddStore,
    canAddStaff,
    canUseFeature,
    isFeatureLocked,
    isPremiumSection,
    getUpgradeMessage,
    getRequiredPlanForFeature,
  };
}
