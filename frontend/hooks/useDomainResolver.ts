'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

const PLATFORM_DOMAIN = 'e-comets.com';
const MAIN_PLATFORM_DOMAINS = ['e-comets.com', 'www.e-comets.com'];

interface ResolvedStore {
  id: string;
  slug: string;
  subdomain: string | null;
  custom_domain: string | null;
  domain_verified: boolean;
  redirect_to_custom_domain: boolean;
}

interface DomainResolution {
  store: ResolvedStore | null;
  loading: boolean;
  error: string | null;
  shouldRedirect: boolean;
  redirectUrl: string | null;
  resolvedVia: 'custom_domain' | 'subdomain' | 'slug' | null;
}

export function useDomainResolver(storeSlug?: string): DomainResolution {
  const [resolution, setResolution] = useState<DomainResolution>({
    store: null, loading: true, error: null,
    shouldRedirect: false, redirectUrl: null, resolvedVia: null,
  });

  useEffect(() => {
    const resolveDomain = async () => {
      if (typeof window === 'undefined') return;

      const currentHost = window.location.hostname;

      if (MAIN_PLATFORM_DOMAINS.includes(currentHost.toLowerCase())) {
        setResolution({ store: null, loading: false, error: null, shouldRedirect: false, redirectUrl: null, resolvedVia: null });
        return;
      }

      // If we have a storeSlug from the URL, that's the most direct resolution
      if (storeSlug) {
        try {
          const data = await api.get<{ store: ResolvedStore }>(`/storefront/${storeSlug}/`);
          const store = data.store ?? (data as unknown as ResolvedStore);

          // Check if custom domain redirect is needed
          if (store.custom_domain && store.domain_verified && store.redirect_to_custom_domain) {
            const targetUrl = `https://${store.custom_domain}`;
            setResolution({ store, loading: false, error: null, shouldRedirect: true, redirectUrl: targetUrl, resolvedVia: 'slug' });
            return;
          }

          setResolution({ store, loading: false, error: null, shouldRedirect: false, redirectUrl: null, resolvedVia: 'slug' });
        } catch {
          setResolution({ store: null, loading: false, error: 'Store not found', shouldRedirect: false, redirectUrl: null, resolvedVia: null });
        }
        return;
      }

      // Custom domain or subdomain resolution
      const isSubdomain = currentHost.endsWith(`.${PLATFORM_DOMAIN}`);
      if (isSubdomain) {
        const subdomain = currentHost.replace(`.${PLATFORM_DOMAIN}`, '');
        try {
          const data = await api.get<{ store: ResolvedStore }>(`/storefront/${subdomain}/`);
          const store = data.store ?? (data as unknown as ResolvedStore);
          setResolution({ store, loading: false, error: null, shouldRedirect: false, redirectUrl: null, resolvedVia: 'subdomain' });
        } catch {
          setResolution({ store: null, loading: false, error: 'Store not found', shouldRedirect: false, redirectUrl: null, resolvedVia: null });
        }
        return;
      }

      setResolution({ store: null, loading: false, error: null, shouldRedirect: false, redirectUrl: null, resolvedVia: null });
    };

    resolveDomain();
  }, [storeSlug]);

  return resolution;
}
