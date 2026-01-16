import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface V2BreadcrumbsProps {
  items?: BreadcrumbItem[];
  showHome?: boolean;
  separator?: 'chevron' | 'slash' | 'arrow';
  className?: string;
}

export function V2Breadcrumbs({
  items,
  showHome = true,
  separator = 'chevron',
  className,
}: V2BreadcrumbsProps) {
  const location = useLocation();

  // Auto-generate breadcrumbs from path if not provided
  const breadcrumbs = items || generateBreadcrumbs(location.pathname);

  const renderSeparator = () => {
    switch (separator) {
      case 'slash':
        return <span className="text-muted-foreground/50">/</span>;
      case 'arrow':
        return <span className="text-muted-foreground/50">→</span>;
      default:
        return <ChevronRight className="h-4 w-4 text-muted-foreground/50" />;
    }
  };

  if (breadcrumbs.length === 0 && !showHome) return null;

  // JSON-LD structured data for SEO
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      showHome && {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: window.location.origin,
      },
      ...breadcrumbs.map((item, index) => ({
        '@type': 'ListItem',
        position: showHome ? index + 2 : index + 1,
        name: item.label,
        item: item.href ? `${window.location.origin}${item.href}` : undefined,
      })),
    ].filter(Boolean),
  };

  return (
    <>
      {/* SEO Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      {/* Breadcrumb Navigation */}
      <nav
        aria-label="Breadcrumb"
        className={cn('py-4', className)}
      >
        <ol className="flex items-center flex-wrap gap-2 text-sm">
          {/* Home */}
          {showHome && (
            <>
              <li>
                <Link
                  to="/"
                  className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Home className="h-4 w-4" />
                  <span className="sr-only md:not-sr-only">Home</span>
                </Link>
              </li>
              {breadcrumbs.length > 0 && (
                <li className="flex items-center" aria-hidden="true">
                  {renderSeparator()}
                </li>
              )}
            </>
          )}

          {/* Breadcrumb Items */}
          {breadcrumbs.map((item, index) => {
            const isLast = index === breadcrumbs.length - 1;

            return (
              <React.Fragment key={item.href || item.label}>
                <li>
                  {isLast || !item.href ? (
                    <span
                      className={cn(
                        isLast
                          ? 'font-medium text-foreground'
                          : 'text-muted-foreground'
                      )}
                      aria-current={isLast ? 'page' : undefined}
                    >
                      {item.label}
                    </span>
                  ) : (
                    <Link
                      to={item.href}
                      className="text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {item.label}
                    </Link>
                  )}
                </li>
                {!isLast && (
                  <li className="flex items-center" aria-hidden="true">
                    {renderSeparator()}
                  </li>
                )}
              </React.Fragment>
            );
          })}
        </ol>
      </nav>
    </>
  );
}

// Helper function to generate breadcrumbs from pathname
function generateBreadcrumbs(pathname: string): BreadcrumbItem[] {
  const segments = pathname.split('/').filter(Boolean);

  return segments.map((segment, index) => {
    const href = '/' + segments.slice(0, index + 1).join('/');
    const label = formatSegmentLabel(segment);

    return {
      label,
      href: index === segments.length - 1 ? undefined : href,
    };
  });
}

// Format URL segment to readable label
function formatSegmentLabel(segment: string): string {
  // Handle common URL patterns
  const patterns: Record<string, string> = {
    products: 'Products',
    categories: 'Categories',
    collections: 'Collections',
    cart: 'Cart',
    checkout: 'Checkout',
    account: 'My Account',
    orders: 'Orders',
    wishlist: 'Wishlist',
    about: 'About Us',
    contact: 'Contact',
    blog: 'Blog',
    faqs: 'FAQs',
  };

  if (patterns[segment.toLowerCase()]) {
    return patterns[segment.toLowerCase()];
  }

  // Convert slug to title case
  return segment
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export default V2Breadcrumbs;
