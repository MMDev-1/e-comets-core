'use client';
// Subscription Hook - Uses centralized plan configuration
import { useMemo } from 'react';
import { differenceInDays } from 'date-fns';
import { Store } from '@/hooks/useStore';
import { PLANS, PlanId, PlanConfig, PLAN_ORDER, isHigherPlan, getMinimumPlanForFeature } from '@/lib/planConfig';
import { ALL_THEME_IDS } from '@/themes/themeMapping';
import { ThemeId } from '@/themes/types';

export type SubscriptionPlan = PlanId;

// Re-export for backwards compatibility
export type { PlanConfig };

export interface SubscriptionStatus {
  isActive: boolean;
  isTrial: boolean;
  isExpired: boolean;
  daysLeft: number | null;
  plan: SubscriptionPlan;
  planConfig: PlanConfig;
}

// Use unified theme IDs from theme mapping
export const ALL_THEMES = ALL_THEME_IDS;

export function useSubscription(store: Store | null) {
  const status = useMemo<SubscriptionStatus>(() => {
    if (!store) {
      return {
        isActive: false,
        isTrial: false,
        isExpired: true,
        daysLeft: null,
        plan: 'starter',
        planConfig: PLANS.starter,
      };
    }

    const plan = (store as any).subscription_plan as SubscriptionPlan || 'starter';
    const planConfig = PLANS[plan] || PLANS.starter;
    const subscriptionStatus = store.subscription_status;
    const trialEnds = store.trial_ends_at ? new Date(store.trial_ends_at) : null;

    let isActive = subscriptionStatus === 'active';
    let isTrial = subscriptionStatus === 'trial';
    let isExpired = false;
    let daysLeft: number | null = null;

    if (isTrial && trialEnds) {
      daysLeft = differenceInDays(trialEnds, new Date());
      if (daysLeft <= 0) {
        isExpired = true;
        isTrial = false;
        daysLeft = 0;
      }
    }

    if (subscriptionStatus === 'canceled' || subscriptionStatus === 'past_due') {
      isExpired = true;
    }

    if (isTrial || subscriptionStatus === 'active') {
      isActive = true;
    }

    return {
      isActive: isActive && !isExpired,
      isTrial,
      isExpired,
      daysLeft,
      plan,
      planConfig,
    };
  }, [store]);

  // Check if a specific feature is available
  const canAccessFeature = (feature: keyof PlanConfig['features']): boolean => {
    if (!status.isActive) return false;
    return status.planConfig.features[feature] ?? false;
  };

  // Check theme access (all themes available for all plans)
  const canUseTheme = (themeId: string): boolean => {
    if (!status.isActive) return false;
    return ALL_THEMES.includes(themeId as ThemeId);
  };

  // Check product limit
  const isWithinProductLimit = (currentCount: number): boolean => {
    if (!status.isActive) return false;
    if (status.planConfig.limits.products === -1) return true;
    return currentCount < status.planConfig.limits.products;
  };

  // Check store limit
  const isWithinStoreLimit = (currentCount: number): boolean => {
    if (!status.isActive) return false;
    if (status.planConfig.limits.stores === -1) return true;
    return currentCount < status.planConfig.limits.stores;
  };

  // Check staff limit
  const isWithinStaffLimit = (currentCount: number): boolean => {
    if (!status.isActive) return false;
    if (status.planConfig.limits.staff === -1) return true;
    return currentCount < status.planConfig.limits.staff;
  };

  // Check section limit for page builder
  const isWithinSectionLimit = (currentCount: number): boolean => {
    if (!status.isActive) return false;
    if (status.planConfig.limits.pageBuilderSections === -1) return true;
    return currentCount < status.planConfig.limits.pageBuilderSections;
  };

  // Get upgrade message
  const getUpgradeMessage = (feature: string): string => {
    const nextPlan = PLAN_ORDER[PLAN_ORDER.indexOf(status.plan) + 1];
    if (!nextPlan) return 'You have the highest plan';
    
    const nextPlanConfig = PLANS[nextPlan];
    return `Upgrade to ${nextPlanConfig.name} (${nextPlanConfig.priceLabel}) to unlock ${feature}`;
  };

  // Check if feature requires higher plan
  const requiresUpgrade = (feature: keyof PlanConfig['features']): boolean => {
    const requiredPlan = getMinimumPlanForFeature(feature);
    return isHigherPlan(requiredPlan, status.plan);
  };

  // Get minimum plan for a feature
  const getRequiredPlan = (feature: keyof PlanConfig['features']): PlanId => {
    return getMinimumPlanForFeature(feature);
  };

  return {
    ...status,
    canAccessFeature,
    canUseTheme,
    isWithinProductLimit,
    isWithinStoreLimit,
    isWithinStaffLimit,
    isWithinSectionLimit,
    getUpgradeMessage,
    requiresUpgrade,
    getRequiredPlan,
    // Expose limits directly
    limits: status.planConfig.limits,
    features: status.planConfig.features,
    // All plans config for UI
    allPlans: PLANS,
  };
}

// Helper functions for display
export function getPlanName(plan: SubscriptionPlan): string {
  return PLANS[plan]?.name || 'Starter';
}

export function getPlanPrice(plan: SubscriptionPlan): string {
  return PLANS[plan]?.priceLabel || '$29/mo';
}

export function getPlanFeatures(plan: SubscriptionPlan): string[] {
  const planConfig = PLANS[plan];
  if (!planConfig) return [];

  const features: string[] = [];
  
  // Limits
  features.push(planConfig.limits.stores === -1 ? 'Unlimited Stores' : `${planConfig.limits.stores} Store${planConfig.limits.stores > 1 ? 's' : ''}`);
  features.push(planConfig.limits.products === -1 ? 'Unlimited Products' : `${planConfig.limits.products} Products`);
  
  // Key features
  if (planConfig.features.allThemes) features.push('All Themes');
  if (planConfig.features.aiFeatures) features.push('AI Features');
  if (planConfig.features.customDomain) features.push('Custom Domain');
  if (planConfig.features.catalogPriceRules) features.push('Price Rules');
  if (planConfig.features.staffAccess) features.push('Staff Access');
  if (planConfig.features.whiteLabel) features.push('White Label');
  if (planConfig.features.apiAccess) features.push('API Access');
  if (planConfig.features.prioritySupport) features.push('Priority Support');
  if (planConfig.features.dedicatedManager) features.push('Dedicated Manager');
  
  return features;
}
