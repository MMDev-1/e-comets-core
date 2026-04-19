// Google Analytics 4 Integration Hook
// Provides event tracking for conversions, page views, and user actions

import { useEffect, useCallback } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

// GA4 Measurement ID - set in environment or here
const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || '';

// Types for GA events
type GAEventParams = {
  [key: string]: string | number | boolean | undefined;
};

// Declare gtag on window
declare global {
  interface Window {
    dataLayer: unknown[];
    gtag: (...args: unknown[]) => void;
  }
}

// Initialize Google Analytics
export function initGoogleAnalytics(measurementId?: string): void {
  const id = measurementId || GA_MEASUREMENT_ID;
  if (!id || typeof window === 'undefined') return;

  // Check if already initialized
  if (typeof window.gtag === 'function') return;

  // Add gtag script
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
  document.head.appendChild(script);

  // Initialize dataLayer and gtag
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer.push(args);
  };
  window.gtag('js', new Date());
  window.gtag('config', id, {
    send_page_view: false, // We'll track manually for SPA
  });
}

// Track page views (for SPA navigation)
export function trackPageView(path: string, title?: string): void {
  if (!window.gtag) return;
  
  window.gtag('event', 'page_view', {
    page_path: path,
    page_title: title || document.title,
    page_location: window.location.href,
  });
}

// Track custom events
export function trackEvent(
  eventName: string,
  params?: GAEventParams
): void {
  if (!window.gtag) return;
  
  window.gtag('event', eventName, params);
}

// Pre-defined conversion events for E-COMETS SaaS
export const GA_EVENTS = {
  // Signup & Trial Events
  SIGNUP_START: 'signup_start',
  SIGNUP_COMPLETE: 'signup_complete',
  FREE_TRIAL_START: 'free_trial_start',
  
  // Plan Selection
  PLAN_VIEW: 'plan_view',
  PLAN_SELECT: 'plan_select',
  PLAN_UPGRADE: 'plan_upgrade',
  
  // Store Actions
  STORE_CREATE: 'store_create',
  STORE_LAUNCH: 'store_launch',
  PRODUCT_ADD: 'product_add',
  THEME_SELECT: 'theme_select',
  
  // Engagement
  DEMO_VIEW: 'demo_view',
  FEATURE_CLICK: 'feature_click',
  CTA_CLICK: 'cta_click',
  
  // Support
  DISCORD_JOIN: 'discord_join',
  CONTACT_FORM: 'contact_form',
  
  // E-commerce (for merchant stores)
  ADD_TO_CART: 'add_to_cart',
  BEGIN_CHECKOUT: 'begin_checkout',
  PURCHASE: 'purchase',
} as const;

// Convenience functions for common events
export function trackSignup(method: string = 'email'): void {
  trackEvent(GA_EVENTS.SIGNUP_COMPLETE, { method });
}

export function trackFreeTrialStart(planId: string): void {
  trackEvent(GA_EVENTS.FREE_TRIAL_START, { plan_id: planId });
}

export function trackPlanSelect(planId: string, price: number): void {
  trackEvent(GA_EVENTS.PLAN_SELECT, {
    plan_id: planId,
    value: price,
    currency: 'USD',
  });
}

export function trackStoreCreate(storeId: string, theme: string): void {
  trackEvent(GA_EVENTS.STORE_CREATE, {
    store_id: storeId,
    theme,
  });
}

export function trackDemoView(demoType: string): void {
  trackEvent(GA_EVENTS.DEMO_VIEW, { demo_type: demoType });
}

export function trackCTAClick(ctaName: string, location: string): void {
  trackEvent(GA_EVENTS.CTA_CLICK, {
    cta_name: ctaName,
    location,
  });
}

// React hook for automatic page view tracking
export function useGoogleAnalytics(): {
  trackEvent: typeof trackEvent;
  trackPageView: typeof trackPageView;
} {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Track page views on route change
  useEffect(() => {
    const search = searchParams?.toString() ?? '';
    trackPageView(pathname + (search ? `?${search}` : ''));
  }, [pathname, searchParams]);

  return {
    trackEvent: useCallback(trackEvent, []),
    trackPageView: useCallback(trackPageView, []),
  };
}

// Hook for tracking specific conversion goals
export function useConversionTracking() {
  return {
    trackSignup,
    trackFreeTrialStart,
    trackPlanSelect,
    trackStoreCreate,
    trackDemoView,
    trackCTAClick,
  };
}

export default useGoogleAnalytics;
