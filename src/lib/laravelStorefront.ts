import { laravelApiJson } from '@/lib/laravelApi';

type Paginated<T> = {
  data: T[];
  meta: { current_page: number; last_page: number; per_page: number; total: number };
};

export type LaravelPublicStore = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  theme: string | null;
  logo_url: string | null;
  banner_url: string | null;
  primary_color: string | null;
  is_active: boolean;
  subscription_status: string | null;
  trial_ends_at: string | null;
  settings: Record<string, unknown> | null;
  homepage_sections: unknown[];
};

export type LaravelPublicProduct = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  short_description: string | null;
  price: number;
  compare_at_price: number | null;
  images: string[];
  tags: string[] | null;
  category_id: string | null;
  is_featured: boolean;
  is_active: boolean;
  info_sections: unknown[] | null;
  variants: LaravelPublicVariant[];
  category: LaravelPublicCategory | null;
};

export type LaravelPublicVariant = {
  id: string;
  name: string;
  price: number | null;
  sku: string | null;
  quantity: number;
  options: Record<string, string> | null;
  image_url: string | null;
  is_active: boolean;
};

export type LaravelPublicCategory = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  parent_id: string | null;
  sort_order: number | null;
  is_active: boolean;
};

export async function storefrontGetStore(slug: string): Promise<LaravelPublicStore> {
  const res = await laravelApiJson<{ data: LaravelPublicStore }>(`/api/v1/storefront/stores/${slug}`);
  return res.data;
}

export async function storefrontGetCategories(slug: string): Promise<LaravelPublicCategory[]> {
  const res = await laravelApiJson<{ data: LaravelPublicCategory[] }>(
    `/api/v1/storefront/stores/${slug}/categories`,
  );
  return res.data;
}

export async function storefrontGetProducts(
  slug: string,
  params: { per_page?: number; page?: number; category?: string } = {},
): Promise<{ data: LaravelPublicProduct[]; meta: Paginated<unknown>['meta'] }> {
  const qs = new URLSearchParams();
  if (params.per_page) qs.set('per_page', String(params.per_page));
  if (params.page) qs.set('page', String(params.page));
  if (params.category) qs.set('category', params.category);
  const res = await laravelApiJson<Paginated<LaravelPublicProduct>>(
    `/api/v1/storefront/stores/${slug}/products${qs.toString() ? `?${qs}` : ''}`,
  );
  return res;
}

export async function storefrontGetProduct(
  slug: string,
  productSlug: string,
): Promise<LaravelPublicProduct> {
  const res = await laravelApiJson<{ data: LaravelPublicProduct }>(
    `/api/v1/storefront/stores/${slug}/products/${productSlug}`,
  );
  return res.data;
}

export type LaravelPublicOrder = {
  id: string;
  order_number: string;
  status: string;
  total: number;
  subtotal: number;
  shipping_amount: number;
  discount_amount: number;
  tax_amount: number;
  currency: string;
  created_at: string;
  shipping_address: unknown;
  payment_method: string | null;
  shipping_method_id: string | null;
  store: { name: string; slug: string; logo_url: string | null; settings: unknown } | null;
  items: Array<{ id: string; name: string; quantity: number; unit_price: number; total: number }>;
};

export async function storefrontGetOrder(slug: string, orderId: string): Promise<LaravelPublicOrder> {
  const res = await laravelApiJson<{ data: LaravelPublicOrder }>(
    `/api/v1/storefront/stores/${slug}/orders/${orderId}`,
  );
  return res.data;
}
