// Reusable Breadcrumbs component for consistent navigation across storefront pages

import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  storeSlug: string;
  className?: string;
  showHome?: boolean;
  variant?: 'default' | 'minimal' | 'full';
}

export function Breadcrumbs({ 
  items, 
  storeSlug, 
  className,
  showHome = true,
  variant = 'default'
}: BreadcrumbsProps) {
  const allItems: BreadcrumbItem[] = showHome 
    ? [{ label: 'Home', href: `/store/${storeSlug}` }, ...items]
    : items;

  const variantStyles = {
    default: 'py-3 md:py-4',
    minimal: 'py-2',
    full: 'py-4 md:py-6 border-b border-border/30',
  };

  return (
    <nav 
      aria-label="Breadcrumb"
      className={cn(
        'container mx-auto px-4',
        variantStyles[variant],
        className
      )}
    >
      <ol className="flex items-center gap-2 text-sm flex-wrap">
        {allItems.map((item, index) => {
          const isLast = index === allItems.length - 1;
          const isFirst = index === 0;

          return (
            <li key={index} className="flex items-center gap-2">
              {index > 0 && (
                <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/60 flex-shrink-0" />
              )}
              
              {item.href && !isLast ? (
                <Link
                  to={item.href}
                  className={cn(
                    'transition-colors hover:text-foreground flex items-center gap-1.5',
                    isLast 
                      ? 'text-foreground font-medium' 
                      : 'text-muted-foreground'
                  )}
                >
                  {isFirst && showHome && variant !== 'minimal' && (
                    <Home className="h-3.5 w-3.5" />
                  )}
                  <span className={cn(
                    variant === 'minimal' && 'hidden sm:inline',
                    isFirst && variant === 'minimal' && 'inline'
                  )}>
                    {item.label}
                  </span>
                </Link>
              ) : (
                <span 
                  className={cn(
                    'text-foreground font-medium',
                    'line-clamp-1 max-w-[200px] sm:max-w-none'
                  )}
                  aria-current={isLast ? 'page' : undefined}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

// Structured data helper for SEO
export function generateBreadcrumbSchema(items: BreadcrumbItem[], storeSlug: string, baseUrl: string) {
  const allItems = [{ label: 'Home', href: `/store/${storeSlug}` }, ...items];
  
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: allItems.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.label,
      item: item.href ? `${baseUrl}${item.href}` : undefined,
    })),
  };
}
