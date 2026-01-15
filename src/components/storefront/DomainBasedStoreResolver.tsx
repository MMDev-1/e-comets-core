import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

const PLATFORM_DOMAIN = 'e-comets.com';
// Main platform domains that should show the landing page, not store resolution
const MAIN_PLATFORM_DOMAINS = [
  'e-comets.com',
  'www.e-comets.com',
  'ecomets.store',
  'www.ecomets.store',
  'e-comets.vercel.app',
];

/**
 * Component that checks if the current hostname corresponds to a store's
 * custom domain or subdomain, and redirects to the appropriate store page.
 * This should be rendered on the root route for domain-based store resolution.
 */
export function DomainBasedStoreResolver({
  fallback,
}: {
  fallback?: React.ReactNode;
}) {
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const resolveStore = async () => {
      // Get hostname from window.location (browser) or from forwarded headers if available
      // Note: Forwarded headers are only available server-side, but the Cloudflare worker
      // should preserve the original hostname in the browser's window.location
      let currentHost = window.location.hostname;

      // Skip resolution for development/local environments and Lovable preview domains
      if (
        currentHost === 'localhost' ||
        currentHost.includes('lovableproject.com') ||
        currentHost.includes('lovable.app') ||
        currentHost.includes('127.0.0.1')
      ) {
        setChecking(false);
        return;
      }

      // Skip resolution for main platform domains - show landing page
      if (MAIN_PLATFORM_DOMAINS.includes(currentHost.toLowerCase())) {
        setChecking(false);
        return;
      }

      try {
        // Normalize host - check both with and without www prefix
        const hostsToCheck = [currentHost.toLowerCase()];
        const normalizedHost = currentHost.toLowerCase();
        if (normalizedHost.startsWith('www.')) {
          hostsToCheck.push(normalizedHost.replace('www.', ''));
        } else {
          hostsToCheck.push(`www.${normalizedHost}`);
        }

        // 1. Check if current host is a custom domain in store_domains table
        // This is the primary source of truth for custom domains
        const { data: storeByDomain, error: domainError } = await supabase
          .from('store_domains')
          .select(`
            domain,
            status,
            ssl_provisioned,
            stores!inner (
              slug,
              is_active,
              custom_domain,
              domain_verified,
              redirect_to_custom_domain
            )
          `)
          .in('domain', hostsToCheck)
          .eq('status', 'verified')
          .eq('ssl_provisioned', true)
          .maybeSingle();

        // Filter in JavaScript since Supabase doesn't support nested filters well
        if (storeByDomain && storeByDomain.stores && (storeByDomain.stores as any).is_active) {
          const store = storeByDomain.stores as any;
          // Navigate to the store's storefront
          navigate(`/store/${store.slug}`, { replace: true });
          return;
        }

        // 2. Fallback: Check stores.custom_domain for backwards compatibility
        // (in case store_domains wasn't populated but stores.custom_domain was)
        const { data: storeByCustomDomain } = await supabase
          .from('stores')
          .select('slug, custom_domain, domain_verified')
          .in('custom_domain', hostsToCheck)
          .eq('domain_verified', true)
          .eq('is_active', true)
          .maybeSingle();

        if (storeByCustomDomain) {
          // Navigate to the store's storefront
          navigate(`/store/${storeByCustomDomain.slug}`, { replace: true });
          return;
        }

        // 3. Check if current host is a subdomain of the platform
        if (currentHost.endsWith(`.${PLATFORM_DOMAIN}`)) {
          const subdomain = currentHost.replace(`.${PLATFORM_DOMAIN}`, '');

          if (subdomain && subdomain !== 'www') {
            const { data: storeBySubdomain } = await supabase
              .from('stores')
              .select(
                'slug, subdomain, custom_domain, domain_verified, redirect_to_custom_domain'
              )
              .eq('subdomain', subdomain)
              .eq('is_active', true)
              .maybeSingle();

            if (storeBySubdomain) {
              // Check if we should redirect to custom domain
              if (
                storeBySubdomain.domain_verified &&
                storeBySubdomain.custom_domain &&
                storeBySubdomain.redirect_to_custom_domain
              ) {
                window.location.href = `https://${storeBySubdomain.custom_domain}`;
                return;
              }

              // Navigate to the store's storefront
              navigate(`/store/${storeBySubdomain.slug}`, { replace: true });
              return;
            }
          }
        }

        // No store found for this domain
        setError('Store not found for this domain');
      } catch (err) {
        console.error('Error resolving store by domain:', err);
        setError('Error resolving store');
      } finally {
        setChecking(false);
      }
    };

    resolveStore();
  }, [navigate]);

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="h-12 w-12 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          <p className="text-muted-foreground">Loading store...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-2">Store Not Found</h1>
          <p className="text-muted-foreground">{error}</p>
        </div>
      </div>
    );
  }

  return <>{fallback ?? null}</>;
}
