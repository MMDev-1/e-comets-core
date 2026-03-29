import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { isLaravelAuthEnabled, laravelApiJson } from '@/lib/laravelApi';

const PLATFORM_DOMAIN = 'e-comets.com';
// Main platform domains that should NOT resolve to any store
// Only exact matches - subdomains like store-slug.e-comets.com should resolve
const MAIN_PLATFORM_DOMAINS = [
  'e-comets.com',
  'www.e-comets.com', // Redirect www to non-www at DNS/server level
];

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
    store: null,
    loading: true,
    error: null,
    shouldRedirect: false,
    redirectUrl: null,
    resolvedVia: null,
  });

  useEffect(() => {
    const resolveDomain = async () => {
      const currentHost = window.location.hostname;
      const currentPath = window.location.pathname;

      // Skip resolution for main platform domains
      if (MAIN_PLATFORM_DOMAINS.includes(currentHost.toLowerCase())) {
        setResolution({
          store: null,
          loading: false,
          error: null,
          shouldRedirect: false,
          redirectUrl: null,
          resolvedVia: null,
        });
        return;
      }

      // 1. Check if we're on a custom domain
      if (!currentHost.includes('localhost') &&
          !currentHost.includes('lovableproject.com') &&
          !currentHost.endsWith(PLATFORM_DOMAIN)) {

        if (isLaravelAuthEnabled()) {
          try {
            const res = await laravelApiJson<{ store: ResolvedStore | null }>(
              `/api/v1/storefront/resolve-domain?host=${encodeURIComponent(currentHost)}`,
            );
            if (res.store) {
              setResolution({ store: res.store, loading: false, error: null, shouldRedirect: false, redirectUrl: null, resolvedVia: 'custom_domain' });
              return;
            }
          } catch { /* fall through */ }
        }

        // Try to find store by custom domain
        const { data: storeByDomain, error } = await supabase
          .from('stores')
          .select('id, slug, subdomain, custom_domain, domain_verified, redirect_to_custom_domain')
          .eq('custom_domain', currentHost)
          .eq('domain_verified', true)
          .eq('is_active', true)
          .single();

        if (storeByDomain && !error) {
          setResolution({
            store: storeByDomain as ResolvedStore,
            loading: false,
            error: null,
            shouldRedirect: false,
            redirectUrl: null,
            resolvedVia: 'custom_domain',
          });
          return;
        }
      }

      // 2. Check if we're on a subdomain of the platform domain
      if (currentHost.endsWith(PLATFORM_DOMAIN)) {
        const subdomain = currentHost.replace(`.${PLATFORM_DOMAIN}`, '');

        if (subdomain && subdomain !== 'www') {
          if (isLaravelAuthEnabled()) {
            try {
              const res = await laravelApiJson<{ store: ResolvedStore | null }>(
                `/api/v1/storefront/resolve-domain?host=${encodeURIComponent(currentHost)}`,
              );
              if (res.store) {
                const s = res.store;
                if (s.domain_verified && s.custom_domain && s.redirect_to_custom_domain) {
                  setResolution({ store: s, loading: false, error: null, shouldRedirect: true, redirectUrl: `https://${s.custom_domain}${currentPath}`, resolvedVia: 'subdomain' });
                } else {
                  setResolution({ store: s, loading: false, error: null, shouldRedirect: false, redirectUrl: null, resolvedVia: 'subdomain' });
                }
                return;
              }
            } catch { /* fall through */ }
          }

          const { data: storeBySubdomain, error } = await supabase
            .from('stores')
            .select('id, slug, subdomain, custom_domain, domain_verified, redirect_to_custom_domain')
            .eq('subdomain', subdomain)
            .eq('is_active', true)
            .single();

          if (storeBySubdomain && !error) {
            // Check if we should redirect to custom domain
            if (storeBySubdomain.domain_verified && 
                storeBySubdomain.custom_domain && 
                storeBySubdomain.redirect_to_custom_domain) {
              setResolution({
                store: storeBySubdomain as ResolvedStore,
                loading: false,
                error: null,
                shouldRedirect: true,
                redirectUrl: `https://${storeBySubdomain.custom_domain}${currentPath}`,
                resolvedVia: 'subdomain',
              });
              return;
            }

            setResolution({
              store: storeBySubdomain as ResolvedStore,
              loading: false,
              error: null,
              shouldRedirect: false,
              redirectUrl: null,
              resolvedVia: 'subdomain',
            });
            return;
          }
        }
      }

      // 3. Fall back to slug-based resolution (development mode)
      if (storeSlug) {
        if (isLaravelAuthEnabled()) {
          try {
            const res = await laravelApiJson<{ store: ResolvedStore | null }>(
              `/api/v1/storefront/resolve-domain?host=${encodeURIComponent(storeSlug)}`,
            );
            // slug fallback: try the slug as a host param — may not match, so also check stores/{slug}
            if (res.store) {
              setResolution({ store: res.store, loading: false, error: null, shouldRedirect: false, redirectUrl: null, resolvedVia: 'slug' });
              return;
            }
          } catch { /* fall through */ }
        }

        const { data: storeBySlug, error } = await supabase
          .from('stores')
          .select('id, slug, subdomain, custom_domain, domain_verified, redirect_to_custom_domain')
          .eq('slug', storeSlug)
          .eq('is_active', true)
          .single();

        if (storeBySlug && !error) {
          setResolution({
            store: storeBySlug as ResolvedStore,
            loading: false,
            error: null,
            shouldRedirect: false,
            redirectUrl: null,
            resolvedVia: 'slug',
          });
          return;
        }
      }

      setResolution({
        store: null,
        loading: false,
        error: 'Store not found',
        shouldRedirect: false,
        redirectUrl: null,
        resolvedVia: null,
      });
    };

    resolveDomain();
  }, [storeSlug]);

  return resolution;
}

// Utility function to get the store URL (for links, sharing, etc.)
export function getStoreUrl(store: {
  slug: string;
  subdomain?: string | null;
  custom_domain?: string | null;
  domain_verified?: boolean;
  redirect_to_custom_domain?: boolean;
}): string {
  // If verified custom domain exists and redirect is enabled, use it
  if (store.domain_verified && store.custom_domain) {
    return `https://${store.custom_domain}`;
  }
  
  // If subdomain exists, use it
  if (store.subdomain) {
    return `https://${store.subdomain}.${PLATFORM_DOMAIN}`;
  }
  
  // Fall back to slug-based URL
  return `${window.location.origin}/store/${store.slug}`;
}

// Export the platform domain for use elsewhere
export { PLATFORM_DOMAIN };
