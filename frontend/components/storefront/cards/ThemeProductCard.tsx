// Theme-Aware Product Card Selector
// Dynamically selects the correct card based on theme ID

import { memo } from 'react';
import { ThemeId } from '@/themes/types';
import { ProductCardProps, ProductCardData } from './types';
import { 
  FashionProductCard,
  ElectronicsProductCard,
  CosmeticsProductCard,
  FoodProductCard,
  HealthProductCard,
  HomeProductCard,
  ToysProductCard,
} from './products';

interface ThemeProductCardProps extends ProductCardProps {
  themeId: ThemeId;
}

// Map theme IDs to their respective card components
const productCardMap: Record<ThemeId, React.ComponentType<ProductCardProps>> = {
  fashion: FashionProductCard,
  electronics: ElectronicsProductCard,
  cosmetics: CosmeticsProductCard,
  food: FoodProductCard,
  health: HealthProductCard,
  home: HomeProductCard,
  toys: ToysProductCard,
};

export const ThemeProductCard = memo(function ThemeProductCard({
  themeId,
  ...props
}: ThemeProductCardProps) {
  const CardComponent = productCardMap[themeId] || FashionProductCard;
  return <CardComponent {...props} />;
});

// Re-export types for convenience
export type { ProductCardData, ProductCardProps };
