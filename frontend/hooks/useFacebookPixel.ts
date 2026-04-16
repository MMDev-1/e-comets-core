// Facebook Pixel Hook for tracking events
import { useEffect } from 'react';

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    fbq: any;
    _fbq: unknown;
  }
}

// Initialize Facebook Pixel (call once in App or layout)
export function initFacebookPixel(pixelId: string) {
  if (typeof window === 'undefined' || typeof window.fbq === 'function') return;

  // Facebook Pixel base code
  const f = window;
  const b = document;
  const e = 'script';
  const v = 'https://connect.facebook.net/en_US/fbevents.js';

  const n = function (...args: unknown[]) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (n as any).callMethod
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ? (n as any).callMethod.apply(n, args)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      : (n as any).queue.push(args);
  };
  if (!f.fbq) {
    f.fbq = n;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (n as any).push = n;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (n as any).loaded = true;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (n as any).version = '2.0';
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (n as any).queue = [];

    const t = b.createElement(e) as HTMLScriptElement;
    t.async = true;
    t.src = v;
    const s = b.getElementsByTagName(e)[0];
    s?.parentNode?.insertBefore(t, s);
  }

  window.fbq('init', pixelId);
  window.fbq('track', 'PageView');
}

// Track standard events
export function trackEvent(
  eventName: string,
  params?: Record<string, unknown>
) {
  if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
    window.fbq('track', eventName, params);
  }
}

// Track custom events
export function trackCustomEvent(
  eventName: string,
  params?: Record<string, unknown>
) {
  if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
    window.fbq('trackCustom', eventName, params);
  }
}

// Hook to track ViewContent on page load
export function useViewContent(params?: {
  content_name?: string;
  content_category?: string;
  content_ids?: string[];
  content_type?: string;
  value?: number;
  currency?: string;
}) {
  useEffect(() => {
    trackEvent('ViewContent', params);
  }, []);
}

// Hook to initialize pixel
export function useFacebookPixel(pixelId: string) {
  useEffect(() => {
    if (pixelId) {
      initFacebookPixel(pixelId);
    }
  }, [pixelId]);
}
