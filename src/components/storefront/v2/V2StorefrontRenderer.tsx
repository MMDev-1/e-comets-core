// V2 Storefront Renderer
// Dynamically renders V2 sections based on page builder configuration
import React from 'react';
import { V2SectionConfig, v2SectionRegistry, V2SectionType } from './registry';
import { V2Header } from './V2Header';
import { V2Footer } from './V2Footer';
import { V2TopBar } from './V2TopBar';
import { V2Breadcrumbs } from './V2Breadcrumbs';
import { V2HeroFullscreen } from './V2HeroFullscreen';
import { V2HeroSplit } from './V2HeroSplit';
import { V2HeroCarousel } from './V2HeroCarousel';
import { V2ProductGrid } from './V2ProductGrid';
import { V2ProductCarousel } from './V2ProductCarousel';
import { V2ProductCard } from './V2ProductCard';
import { V2CategoryGrid } from './V2CategoryGrid';
import { V2CategoryCarousel } from './V2CategoryCarousel';
import { V2TextBlock } from './V2TextBlock';
import { V2ImageGallery } from './V2ImageGallery';
import { V2VideoEmbed } from './V2VideoEmbed';
import { V2Testimonials } from './V2Testimonials';
import { V2Newsletter } from './V2Newsletter';
import { V2TrustBadges } from './V2TrustBadges';
import { V2PromoBanner } from './V2PromoBanner';
import { V2FlashDeals } from './V2FlashDeals';
import { V2FeaturedCollection } from './V2FeaturedCollection';
import { V2QuickView } from './V2QuickView';
// Industry-specific sections
import { V2LookbookGrid } from './sections/V2LookbookGrid';
import { V2SizeGuide } from './sections/V2SizeGuide';
import { V2SpecTable } from './sections/V2SpecTable';
import { V2RecipeCard } from './sections/V2RecipeCard';
import { V2BeforeAfter } from './sections/V2BeforeAfter';
import { V2AgeFilter } from './sections/V2AgeFilter';
import { V2JewelryShowcase } from './sections/V2JewelryShowcase';
import { V2RoomVisualizer } from './sections/V2RoomVisualizer';
import { cn } from '@/lib/utils';

function slugify(value: unknown): string {
  const str = String(value ?? '').trim().toLowerCase();
  return str
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function normalizeProducts(input: unknown): any[] {
  const list = Array.isArray(input) ? input : [];
  return list.map((p: any, idx: number) => {
    const id = String(p?.id ?? `demo-${idx}`);
    const name = String(p?.name ?? 'Product');

    const rawPrice = p?.price;
    const price = typeof rawPrice === 'number' ? rawPrice : Number.parseFloat(String(rawPrice ?? '0')) || 0;

    const rawCompare = p?.compareAtPrice ?? p?.compare_at_price ?? p?.comparePrice;
    const compareAtPrice = rawCompare === undefined || rawCompare === null
      ? undefined
      : (typeof rawCompare === 'number' ? rawCompare : Number.parseFloat(String(rawCompare)));

    const images = Array.isArray(p?.images)
      ? p.images
      : [p?.image, p?.image_url].filter(Boolean);

    return {
      ...p,
      id,
      name,
      slug: String(p?.slug ?? slugify(p?.slug ?? name) ?? id),
      price,
      compareAtPrice,
      images,
      rating: p?.rating === undefined ? undefined : Number(p.rating),
    };
  });
}

function normalizeCategories(input: unknown): any[] {
  const list = Array.isArray(input) ? input : [];
  return list.map((c: any, idx: number) => {
    const id = String(c?.id ?? `cat-${idx}`);
    const name = String(c?.name ?? 'Category');
    const link = String(c?.link ?? c?.href ?? '');
    const linkSlug = link ? link.split('/').filter(Boolean).pop() : '';

    return {
      ...c,
      id,
      name,
      slug: String(c?.slug ?? linkSlug ?? slugify(name) ?? id),
      image: c?.image ?? c?.image_url,
      description: c?.description,
      productCount: c?.productCount,
    };
  });
}

// Component mapping
const componentMap: Record<string, React.ComponentType<any>> = {
  V2Header,
  V2Footer,
  V2TopBar,
  V2Breadcrumbs,
  V2HeroFullscreen,
  V2HeroSplit,
  V2HeroCarousel,
  V2ProductGrid,
  V2ProductCarousel,
  V2ProductCard,
  V2CategoryGrid,
  V2CategoryCarousel,
  V2TextBlock,
  V2ImageGallery,
  V2VideoEmbed,
  V2Testimonials,
  V2Newsletter,
  V2TrustBadges,
  V2PromoBanner,
  V2FlashDeals,
  V2FeaturedCollection,
  V2QuickView,
  // Industry-specific sections
  V2LookbookGrid,
  V2SizeGuide,
  V2SpecTable,
  V2RecipeCard,
  V2BeforeAfter,
  V2AgeFilter,
  V2JewelryShowcase,
  V2RoomVisualizer,
};

interface V2StorefrontRendererProps {
  sections: V2SectionConfig[];
  storeData?: {
    name: string;
    slug: string;
    logoUrl?: string;
    navigation?: { label: string; href: string }[];
    categories?: any[];
    products?: any[];
  };
  className?: string;
  isEditing?: boolean;
  selectedSectionId?: string | null;
  onSelectSection?: (id: string) => void;
}

export function V2StorefrontRenderer({
  sections,
  storeData,
  className,
  isEditing = false,
  selectedSectionId,
  onSelectSection,
}: V2StorefrontRendererProps) {
  // Filter to only enabled sections
  const enabledSections = sections.filter(s => s.enabled);

  const renderSection = (section: V2SectionConfig) => {
    const definition = v2SectionRegistry[section.type];
    if (!definition) {
      console.warn(`Unknown section type: ${section.type}`);
      return null;
    }

    const Component = componentMap[definition.componentName];
    if (!Component) {
      console.warn(`Component not found: ${definition.componentName}`);
      return null;
    }

    // Merge default settings with section settings
    const mergedSettings = {
      ...definition.defaultSettings,
      ...section.settings,
    };

    // Add store data for components that need it.
    // IMPORTANT: section.settings should take precedence over store fallbacks.
    const storeProps: Record<string, unknown> = {};

    if (section.type === 'v2-header') {
      // Header should always reflect the actual store
      storeProps.logo = storeData?.logoUrl;
      storeProps.storeName = storeData?.name;
      storeProps.navigation = storeData?.navigation || [
        { label: 'Shop', href: '/products' },
        { label: 'Categories', href: '/categories' },
        { label: 'About', href: '/about' },
      ];
    }

    if (section.type === 'v2-footer') {
      // Footer should always reflect the actual store
      storeProps.storeName = storeData?.name;
    }

    if (['v2-product-grid', 'v2-product-carousel', 'v2-featured-collection', 'v2-flash-deals'].includes(section.type)) {
      const storeProducts = normalizeProducts(storeData?.products ?? []);
      const settingsProducts = normalizeProducts((mergedSettings as any)?.products ?? []);
      storeProps.products = storeProducts.length > 0 ? storeProducts : settingsProducts;
    }

    if (['v2-category-grid', 'v2-category-carousel'].includes(section.type)) {
      const storeCategories = normalizeCategories(storeData?.categories ?? []);
      const settingsCategories = normalizeCategories((mergedSettings as any)?.categories ?? []);
      storeProps.categories = storeCategories.length > 0 ? storeCategories : settingsCategories;
    }

    // Section wrapper for editing mode
    if (isEditing) {
      return (
        <div
          key={section.id}
          className={cn(
            'relative group transition-all',
            selectedSectionId === section.id && 'ring-2 ring-primary ring-offset-2'
          )}
          onClick={() => onSelectSection?.(section.id)}
        >
          {/* Section overlay with name */}
          <div className={cn(
            'absolute top-0 left-0 right-0 z-10 bg-primary/80 text-primary-foreground px-3 py-1 text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity',
            selectedSectionId === section.id && 'opacity-100'
          )}>
            {definition.icon} {definition.name}
          </div>
          <Component {...mergedSettings} {...storeProps} />
        </div>
      );
    }

    return <Component key={section.id} {...mergedSettings} {...storeProps} />;
  };

  return (
    <div className={cn('min-h-screen flex flex-col', className)}>
      {enabledSections.map(renderSection)}
    </div>
  );
}

export default V2StorefrontRenderer;
