// Theme-Aware Header Selector
// Automatically selects the correct header component based on theme ID
import { ThemeId } from '@/themes/types';
import { HeaderProps } from './types';
import { FashionHeader } from './FashionHeader';
import { ElectronicsHeader } from './ElectronicsHeader';
import { BeautyHeader } from './BeautyHeader';
import { FoodHeader } from './FoodHeader';
import { JewelryHeader } from './JewelryHeader';
import { HomeHeader } from './HomeHeader';
import { KidsHeader } from './KidsHeader';

// Maps unified theme IDs to header components
// Note: BeautyHeader used for cosmetics, JewelryHeader used for health, KidsHeader used for toys
const headerMap: Record<ThemeId, React.ComponentType<HeaderProps>> = {
  fashion: FashionHeader,
  electronics: ElectronicsHeader,
  cosmetics: BeautyHeader,
  food: FoodHeader,
  health: JewelryHeader,
  home: HomeHeader,
  toys: KidsHeader,
};

export function ThemeAwareHeader(props: HeaderProps) {
  const HeaderComponent = headerMap[props.themeId] || FashionHeader;
  return <HeaderComponent {...props} />;
}
