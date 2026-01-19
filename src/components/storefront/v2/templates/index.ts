// V2 Page Templates - Barrel Export

export { V2HomePage } from './V2HomePage';
export { V2FashionHomePage } from './V2FashionHomePage';
export { V2CollectionPage } from './V2CollectionPage';
export { V2ProductPage } from './V2ProductPage';
export { V2CartPage } from './V2CartPage';
export { V2CheckoutPage } from './V2CheckoutPage';
export { V2AccountPage } from './V2AccountPage';

// Re-export types
export type { V2HomePageProps } from './V2HomePage';
export type { V2FashionHomePageProps } from './V2FashionHomePage';
export type { V2CollectionPageProps, FilterGroup, FilterOption } from './V2CollectionPage';
export type { V2ProductPageProps, ProductVariant, ProductOption, ProductReview } from './V2ProductPage';
export type { V2CartPageProps, CartItem } from './V2CartPage';
export type { V2CheckoutPageProps, ShippingMethod, PaymentMethod, CheckoutItem } from './V2CheckoutPage';
export type { V2AccountPageProps, CustomerOrder, CustomerAddress, WishlistItem } from './V2AccountPage';
