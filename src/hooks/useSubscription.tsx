import { useMemo } from 'react';
import { differenceInDays } from 'date-fns';
import { Store } from '@/hooks/useStore';

export type SubscriptionPlan = 'starter' | 'grow' | 'business' | 'enterprise';

export interface PlanLimits {
  maxStores: number;
  maxProducts: number;
  allThemes: boolean;
  aiFeatures: boolean;
  customDomain: boolean;
  whiteLabel: boolean;
  apiAccess: boolean;
  pageBuilder: boolean;
  priceRules: boolean;
  staffAccess: boolean;
  analytics: boolean;
  promoBanners: boolean;
  newsletter: boolean;
}

export interface SubscriptionStatus {
  isActive: boolean;
  isTrial: boolean;
  isExpired: boolean;
  daysLeft: number | null;
  plan: SubscriptionPlan;
  limits: PlanLimits;
}

const PLAN_LIMITS: Record<SubscriptionPlan, PlanLimits> = {
  starter: {
    maxStores: 1,
    maxProducts: 100,
    allThemes: true, // All themes available for all plans
    aiFeatures: false,
    customDomain: false,
    whiteLabel: false,
    apiAccess: false,
    pageBuilder: true, // Basic page builder
    priceRules: false,
    staffAccess: false,
    analytics: true, // Basic analytics
    promoBanners: true,
    newsletter: true,
  },
  grow: {
    maxStores: 3,
    maxProducts: -1, // Unlimited
    allThemes: true,
    aiFeatures: true,
    customDomain: true,
    whiteLabel: false,
    apiAccess: false,
    pageBuilder: true,
    priceRules: true,
    staffAccess: true,
    analytics: true,
    promoBanners: true,
    newsletter: true,
  },
  business: {
    maxStores: 10,
    maxProducts: -1,
    allThemes: true,
    aiFeatures: true,
    customDomain: true,
    whiteLabel: true,
    apiAccess: true,
    pageBuilder: true,
    priceRules: true,
    staffAccess: true,
    analytics: true,
    promoBanners: true,
    newsletter: true,
  },
  enterprise: {
    maxStores: -1,
    maxProducts: -1,
    allThemes: true,
    aiFeatures: true,
    customDomain: true,
    whiteLabel: true,
    apiAccess: true,
    pageBuilder: true,
    priceRules: true,
    staffAccess: true,
    analytics: true,
    promoBanners: true,
    newsletter: true,
  },
};

// All themes available for all subscription plans
export const ALL_THEMES = ['cosmetics', 'electronics', 'fashion', 'food', 'home', 'health', 'toys'];

export function useSubscription(store: Store | null) {
  const status = useMemo<SubscriptionStatus>(() => {
    if (!store) {
      return {
        isActive: false,
        isTrial: false,
        isExpired: true,
        daysLeft: null,
        plan: 'starter',
        limits: PLAN_LIMITS.starter,
      };
    }

    const plan = (store as any).subscription_plan as SubscriptionPlan || 'starter';
    const limits = PLAN_LIMITS[plan] || PLAN_LIMITS.starter;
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

    // Trial and active subscriptions are considered active
    if (isTrial || subscriptionStatus === 'active') {
      isActive = true;
    }

    return {
      isActive: isActive && !isExpired,
      isTrial,
      isExpired,
      daysLeft,
      plan,
      limits,
    };
  }, [store]);

  const canAccessFeature = (feature: keyof PlanLimits): boolean => {
    if (!status.isActive) return false;
    const value = status.limits[feature];
    return typeof value === 'boolean' ? value : true;
  };

  const canUseTheme = (themeId: string): boolean => {
    // All themes available for all plans
    if (!status.isActive) return false;
    return ALL_THEMES.includes(themeId);
  };

  const isWithinProductLimit = (currentCount: number): boolean => {
    if (!status.isActive) return false;
    if (status.limits.maxProducts === -1) return true;
    return currentCount < status.limits.maxProducts;
  };

  const isWithinStoreLimit = (currentCount: number): boolean => {
    if (!status.isActive) return false;
    if (status.limits.maxStores === -1) return true;
    return currentCount < status.limits.maxStores;
  };

  const getUpgradeMessage = (feature: string): string => {
    switch (status.plan) {
      case 'starter':
        return `Upgrade to Grow ($79/mo) to unlock ${feature}`;
      case 'grow':
        return `Upgrade to Business ($299/mo) to unlock ${feature}`;
      case 'business':
        return `Contact us for Enterprise features`;
      default:
        return `Upgrade your plan to access ${feature}`;
    }
  };

  return {
    ...status,
    canAccessFeature,
    canUseTheme,
    isWithinProductLimit,
    isWithinStoreLimit,
    getUpgradeMessage,
    planLimits: PLAN_LIMITS,
  };
}

export function getPlanName(plan: SubscriptionPlan): string {
  const names: Record<SubscriptionPlan, string> = {
    starter: 'Starter',
    grow: 'Grow',
    business: 'Business',
    enterprise: 'Enterprise',
  };
  return names[plan] || 'Starter';
}

export function getPlanPrice(plan: SubscriptionPlan): string {
  const prices: Record<SubscriptionPlan, string> = {
    starter: '$29/mo',
    grow: '$79/mo',
    business: '$299/mo',
    enterprise: 'Custom',
  };
  return prices[plan] || '$29/mo';
}

export function getPlanFeatures(plan: SubscriptionPlan): string[] {
  switch (plan) {
    case 'starter':
      return ['1 Store', '100 Products', 'All Themes', 'Basic Analytics', 'Email Support'];
    case 'grow':
      return ['3 Stores', 'Unlimited Products', 'All Themes', 'AI Features', 'Custom Domain', 'Price Rules', 'Staff Access'];
    case 'business':
      return ['10 Stores', 'Unlimited Products', 'White Label', 'API Access', 'Dedicated Support', 'Full Analytics'];
    case 'enterprise':
      return ['Unlimited Stores', 'Custom Features', 'SLA Guarantee', 'Account Manager', 'Priority Support'];
    default:
      return [];
  }
}
