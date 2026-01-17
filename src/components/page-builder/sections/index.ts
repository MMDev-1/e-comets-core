// Section Registry
// Maps section types to their React components

import { SectionType } from '@/lib/business-types/types';

// Universal sections
export { HeroBanner } from './HeroBanner';
export { FeaturedProducts } from './FeaturedProducts';
export { CategoryGrid } from './CategoryGrid';
export { Testimonials } from './Testimonials';
export { Newsletter } from './Newsletter';
export { TrustBadges } from './TrustBadges';
export { PromoBanner } from './PromoBanner';
export { CountdownDeal } from './CountdownDeal';

// Business-specific sections
export { BeforeAfter } from './BeforeAfter';
export { SpecComparison } from './SpecComparison';
export { MenuShowcase } from './MenuShowcase';
export { MaterialsStory } from './MaterialsStory';
export { RoomVisualizer } from './RoomVisualizer';
export { AgeFilter } from './AgeFilter';
export { Lookbook } from './Lookbook';

// Section component map
import { HeroBanner } from './HeroBanner';
import { FeaturedProducts } from './FeaturedProducts';
import { CategoryGrid } from './CategoryGrid';
import { Testimonials } from './Testimonials';
import { Newsletter } from './Newsletter';
import { TrustBadges } from './TrustBadges';
import { PromoBanner } from './PromoBanner';
import { CountdownDeal } from './CountdownDeal';
import { BeforeAfter } from './BeforeAfter';
import { SpecComparison } from './SpecComparison';
import { MenuShowcase } from './MenuShowcase';
import { MaterialsStory } from './MaterialsStory';
import { RoomVisualizer } from './RoomVisualizer';
import { AgeFilter } from './AgeFilter';
import { Lookbook } from './Lookbook';

export const sectionComponents: Partial<Record<SectionType, React.ComponentType<any>>> = {
  'hero-banner': HeroBanner,
  'featured-products': FeaturedProducts,
  'product-grid': FeaturedProducts,
  'category-grid': CategoryGrid,
  'testimonials': Testimonials,
  'newsletter': Newsletter,
  'trust-badges': TrustBadges,
  'promo-banner': PromoBanner,
  'flash-deals': CountdownDeal,
  'countdown-timer': CountdownDeal,
  // Business-specific
  'before-after': BeforeAfter,
  'spec-comparison': SpecComparison,
  'menu-showcase': MenuShowcase,
  'materials-story': MaterialsStory,
  'room-visualizer': RoomVisualizer,
  'age-filter': AgeFilter,
  'lookbook': Lookbook,
};

export function getSectionComponent(type: SectionType) {
  return sectionComponents[type];
}
