// Theme-Aware Category Card Selector
// Dynamically selects the correct card based on theme ID

import { memo } from 'react';
import { ThemeId } from '@/themes/types';
import { CategoryCardProps, CategoryCardData } from './types';
import { 
  FashionCategoryCard,
  ElectronicsCategoryCard,
  CosmeticsCategoryCard,
  FoodCategoryCard,
  HealthCategoryCard,
  HomeCategoryCard,
  ToysCategoryCard,
} from './categories';

interface ThemeCategoryCardProps extends CategoryCardProps {
  themeId: ThemeId;
}

// Map theme IDs to their respective card components
const categoryCardMap: Record<ThemeId, React.ComponentType<CategoryCardProps>> = {
  fashion: FashionCategoryCard,
  electronics: ElectronicsCategoryCard,
  cosmetics: CosmeticsCategoryCard,
  food: FoodCategoryCard,
  health: HealthCategoryCard,
  home: HomeCategoryCard,
  toys: ToysCategoryCard,
};

export const ThemeCategoryCard = memo(function ThemeCategoryCard({
  themeId,
  ...props
}: ThemeCategoryCardProps) {
  const CardComponent = categoryCardMap[themeId] || FashionCategoryCard;
  return <CardComponent {...props} />;
});

// Re-export types for convenience
export type { CategoryCardData, CategoryCardProps };
