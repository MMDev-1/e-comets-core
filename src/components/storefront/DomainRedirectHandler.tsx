import { useEffect } from 'react';
import { useDomainResolver } from '@/hooks/useDomainResolver';

interface DomainRedirectHandlerProps {
  storeSlug?: string;
  children: React.ReactNode;
}

/**
 * Component that handles domain-based redirects for stores.
 * Wraps storefront pages to check if the current domain should redirect
 * to a custom domain (or vice versa).
 */
export function DomainRedirectHandler({ storeSlug, children }: DomainRedirectHandlerProps) {
  const { shouldRedirect, redirectUrl, loading } = useDomainResolver(storeSlug);

  useEffect(() => {
    if (shouldRedirect && redirectUrl) {
      // Perform the redirect
      window.location.href = redirectUrl;
    }
  }, [shouldRedirect, redirectUrl]);

  // Show nothing while loading or during redirect
  if (loading || (shouldRedirect && redirectUrl)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="h-12 w-12 rounded-full bg-muted animate-spin" />
          <p className="text-muted-foreground">Redirecting...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
