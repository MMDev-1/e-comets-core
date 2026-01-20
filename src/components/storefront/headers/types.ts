// Shared header types
import { ThemeId, Category } from '@/themes/types';

export interface CategoryWithChildren extends Category {
  children?: CategoryWithChildren[];
}

export interface HeaderProps {
  storeName: string;
  logoUrl: string | null;
  storeSlug: string;
  themeId: ThemeId;
  cartCount: number;
  onCartClick: () => void;
  onWishlistClick: () => void;
  storeId?: string;
  categories?: CategoryWithChildren[];
  announcement?: string;
}

export interface MegaMenuChildrenProps {
  category: CategoryWithChildren;
  storeSlug: string;
  onClose: () => void;
}
