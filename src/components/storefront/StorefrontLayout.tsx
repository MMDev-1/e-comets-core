// Unified Storefront Layout Shell
// Provides consistent structure across all themed storefronts

import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { MerchantThemeConfig } from '@/lib/themeConfig';
import { ThemeBuilderConfig } from '@/lib/themeBuilder';
import { cn } from '@/lib/utils';

interface StorefrontLayoutProps {
  children: ReactNode;
  header: ReactNode;
  footer: ReactNode;
  themeConfig?: ThemeBuilderConfig;
  merchantThemeConfig?: MerchantThemeConfig;
  className?: string;
  containerWidth?: 'narrow' | 'standard' | 'wide' | 'full';
  sectionSpacing?: 'compact' | 'normal' | 'spacious';
}

export function StorefrontLayout({
  children,
  header,
  footer,
  themeConfig,
  merchantThemeConfig,
  className,
  containerWidth = 'wide',
  sectionSpacing = 'normal',
}: StorefrontLayoutProps) {
  const layout = themeConfig?.branding?.layout;
  const effectiveContainerWidth = layout?.containerWidth || containerWidth;
  const effectiveSectionSpacing = layout?.sectionSpacing || sectionSpacing;

  const containerClasses = {
    narrow: 'max-w-4xl',
    standard: 'max-w-6xl',
    wide: 'max-w-7xl',
    full: 'max-w-full',
  };

  const spacingClasses = {
    compact: 'space-y-4 md:space-y-6',
    normal: 'space-y-8 md:space-y-12',
    spacious: 'space-y-12 md:space-y-20',
  };

  return (
    <motion.div
      className={cn(
        'min-h-screen bg-background flex flex-col',
        className
      )}
      style={{ fontFamily: 'var(--font-body)' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      {/* Header */}
      {header}

      {/* Main Content */}
      <main className={cn('flex-1', spacingClasses[effectiveSectionSpacing])}>
        {children}
      </main>

      {/* Footer */}
      {footer}
    </motion.div>
  );
}

// Section Container for consistent padding and width
interface SectionContainerProps {
  children: ReactNode;
  className?: string;
  containerWidth?: 'narrow' | 'standard' | 'wide' | 'full';
  padding?: 'none' | 'small' | 'medium' | 'large';
  background?: 'transparent' | 'muted' | 'card' | 'primary' | 'secondary';
  fullWidth?: boolean;
}

export function SectionContainer({
  children,
  className,
  containerWidth = 'wide',
  padding = 'medium',
  background = 'transparent',
  fullWidth = false,
}: SectionContainerProps) {
  const containerClasses = {
    narrow: 'max-w-4xl',
    standard: 'max-w-6xl',
    wide: 'max-w-7xl',
    full: 'max-w-full',
  };

  const paddingClasses = {
    none: '',
    small: 'py-4 md:py-6',
    medium: 'py-8 md:py-12',
    large: 'py-12 md:py-20',
  };

  const backgroundClasses = {
    transparent: '',
    muted: 'bg-muted',
    card: 'bg-card',
    primary: 'bg-primary text-primary-foreground',
    secondary: 'bg-secondary text-secondary-foreground',
  };

  return (
    <section
      className={cn(
        paddingClasses[padding],
        backgroundClasses[background],
        className
      )}
    >
      <div
        className={cn(
          'mx-auto px-4 md:px-6',
          !fullWidth && containerClasses[containerWidth]
        )}
      >
        {children}
      </div>
    </section>
  );
}

// Section Title component for consistent heading styles
interface SectionTitleProps {
  title: string;
  subtitle?: string;
  alignment?: 'left' | 'center' | 'right';
  size?: 'small' | 'medium' | 'large';
  className?: string;
}

export function SectionTitle({
  title,
  subtitle,
  alignment = 'center',
  size = 'medium',
  className,
}: SectionTitleProps) {
  const alignmentClasses = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
  };

  const sizeClasses = {
    small: {
      title: 'text-xl md:text-2xl',
      subtitle: 'text-sm',
    },
    medium: {
      title: 'text-2xl md:text-3xl',
      subtitle: 'text-base',
    },
    large: {
      title: 'text-3xl md:text-4xl',
      subtitle: 'text-lg',
    },
  };

  return (
    <div className={cn('mb-6 md:mb-8', alignmentClasses[alignment], className)}>
      <h2
        className={cn(
          'font-semibold tracking-tight text-foreground',
          sizeClasses[size].title
        )}
        style={{ fontFamily: 'var(--font-display)' }}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={cn(
            'mt-2 text-muted-foreground',
            sizeClasses[size].subtitle
          )}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}

// Product Grid Container with responsive columns
interface ProductGridProps {
  children: ReactNode;
  columns?: 2 | 3 | 4 | 5 | 6;
  gap?: 'small' | 'medium' | 'large';
  className?: string;
}

export function ProductGrid({
  children,
  columns = 4,
  gap = 'medium',
  className,
}: ProductGridProps) {
  const columnClasses = {
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-2 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
    5: 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5',
    6: 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6',
  };

  const gapClasses = {
    small: 'gap-2 md:gap-3',
    medium: 'gap-4 md:gap-6',
    large: 'gap-6 md:gap-8',
  };

  return (
    <div
      className={cn(
        'grid',
        columnClasses[columns],
        gapClasses[gap],
        className
      )}
    >
      {children}
    </div>
  );
}

// Category Grid Container
interface CategoryGridProps {
  children: ReactNode;
  columns?: 2 | 3 | 4 | 5 | 6;
  layout?: 'grid' | 'masonry';
  gap?: 'small' | 'medium' | 'large';
  className?: string;
}

export function CategoryGrid({
  children,
  columns = 3,
  layout = 'grid',
  gap = 'medium',
  className,
}: CategoryGridProps) {
  const columnClasses = {
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-2 sm:grid-cols-2 lg:grid-cols-4',
    5: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5',
    6: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6',
  };

  const gapClasses = {
    small: 'gap-2 md:gap-3',
    medium: 'gap-4 md:gap-6',
    large: 'gap-6 md:gap-8',
  };

  return (
    <div
      className={cn(
        'grid',
        columnClasses[columns],
        gapClasses[gap],
        layout === 'masonry' && 'auto-rows-[minmax(200px,auto)]',
        className
      )}
    >
      {children}
    </div>
  );
}

// Carousel Container with consistent styles
interface CarouselContainerProps {
  children: ReactNode;
  className?: string;
}

export function CarouselContainer({ children, className }: CarouselContainerProps) {
  return (
    <div className={cn('relative overflow-hidden', className)}>
      {children}
    </div>
  );
}

export default StorefrontLayout;
