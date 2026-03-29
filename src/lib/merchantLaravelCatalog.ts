import { formatLaravelError, laravelApiJson } from '@/lib/laravelApi';

/** Matches `ProductVariant` from VariantEditor for API sync only. */
export type VariantSyncInput = {
  id?: string;
  name: string;
  sku: string;
  price: number | null;
  compare_at_price: number | null;
  quantity: number;
  is_active: boolean;
  options: Record<string, string>;
  images?: string[];
};

type Paginated<T> = {
  data: T[];
  meta: { current_page: number; last_page: number; per_page: number; total: number };
};

async function fetchAllPages<T>(pathBase: string): Promise<T[]> {
  const all: T[] = [];
  let page = 1;
  let lastPage = 1;
  const sep = pathBase.includes('?') ? '&' : '?';
  do {
    const res = await laravelApiJson<Paginated<T>>(`${pathBase}${sep}page=${page}&per_page=100`);
    all.push(...res.data);
    lastPage = res.meta.last_page;
    page++;
  } while (page <= lastPage);
  return all;
}

export type LaravelProductRow = {
  id: string;
  name: string;
  slug: string;
  price: number | string;
  compare_at_price?: number | string | null;
  quantity: number;
  is_active: boolean;
  is_featured: boolean;
  images?: unknown;
  created_at?: string | null;
  category_id?: string | null;
  variants?: unknown;
};

export async function laravelListProducts(storeId: string): Promise<LaravelProductRow[]> {
  return fetchAllPages<LaravelProductRow>(`/api/v1/merchant/stores/${storeId}/products`);
}

export async function laravelDeleteProduct(storeId: string, productId: string): Promise<void> {
  await laravelApiJson(`/api/v1/merchant/stores/${storeId}/products/${productId}`, {
    method: 'DELETE',
  });
}

export async function laravelPatchProduct(
  storeId: string,
  productId: string,
  body: Record<string, unknown>,
): Promise<void> {
  await laravelApiJson(`/api/v1/merchant/stores/${storeId}/products/${productId}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export type LaravelCategoryRow = {
  id: string;
  store_id?: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  wallpaper_url: string | null;
  icon: string | null;
  parent_id: string | null;
  sort_order: number;
  is_active: boolean;
  show_in_mega_menu: boolean;
  meta_title: string | null;
  meta_description: string | null;
};

export async function laravelListCategories(storeId: string): Promise<LaravelCategoryRow[]> {
  return fetchAllPages<LaravelCategoryRow>(`/api/v1/merchant/stores/${storeId}/categories`);
}

export async function laravelCreateCategory(
  storeId: string,
  body: Record<string, unknown>,
): Promise<LaravelCategoryRow> {
  const res = await laravelApiJson<{ data: LaravelCategoryRow }>(
    `/api/v1/merchant/stores/${storeId}/categories`,
    { method: 'POST', body: JSON.stringify(body) },
  );
  return res.data;
}

export async function laravelUpdateCategory(
  storeId: string,
  categoryId: string,
  body: Record<string, unknown>,
): Promise<LaravelCategoryRow> {
  const res = await laravelApiJson<{ data: LaravelCategoryRow }>(
    `/api/v1/merchant/stores/${storeId}/categories/${categoryId}`,
    { method: 'PATCH', body: JSON.stringify(body) },
  );
  return res.data;
}

export async function laravelDeleteCategory(storeId: string, categoryId: string): Promise<void> {
  await laravelApiJson(`/api/v1/merchant/stores/${storeId}/categories/${categoryId}`, {
    method: 'DELETE',
  });
}

export type LaravelProductDetail = LaravelProductRow & {
  description?: string | null;
  short_description?: string | null;
  sku?: string | null;
  meta_title?: string | null;
  meta_description?: string | null;
  cost_price?: number | string | null;
  barcode?: string | null;
  weight?: number | string | null;
  all_category_ids?: string[];
  track_quantity?: boolean;
  allow_backorder?: boolean;
  tags?: string[] | null;
  seo_keywords?: string[] | null;
  info_sections?: unknown;
  countdown_ends_at?: string | null;
  countdown_text?: string | null;
  variants?: Array<{
    id: string;
    name: string;
    sku: string | null;
    price: number | string | null;
    compare_at_price: number | string | null;
    quantity: number;
    options: Record<string, string> | null;
    images?: string[] | null;
    is_active: boolean;
  }>;
};

export async function laravelGetProduct(storeId: string, productId: string): Promise<LaravelProductDetail> {
  const res = await laravelApiJson<{ data: LaravelProductDetail }>(
    `/api/v1/merchant/stores/${storeId}/products/${productId}`,
  );
  return res.data;
}

export async function laravelCreateProduct(
  storeId: string,
  body: Record<string, unknown>,
): Promise<string> {
  const res = await laravelApiJson<{ data: { id: string } }>(
    `/api/v1/merchant/stores/${storeId}/products`,
    { method: 'POST', body: JSON.stringify(body) },
  );
  return res.data.id;
}

function variantPayload(v: VariantSyncInput): Record<string, unknown> {
  return {
    name: v.name,
    sku: v.sku || null,
    price: v.price ?? null,
    compare_at_price: v.compare_at_price ?? null,
    quantity: v.quantity,
    options: v.options || {},
    images: v.images && v.images.length > 0 ? v.images : null,
    is_active: v.is_active,
  };
}

export async function laravelSyncProductVariants(
  storeId: string,
  productId: string,
  variants: VariantSyncInput[],
  previousIds: string[],
): Promise<void> {
  const currentIds = variants.map((v) => v.id).filter(Boolean) as string[];
  const toRemove = previousIds.filter((id) => !currentIds.includes(id));
  for (const vid of toRemove) {
    await laravelApiJson(
      `/api/v1/merchant/stores/${storeId}/products/${productId}/variants/${vid}`,
      { method: 'DELETE' },
    );
  }
  for (const v of variants) {
    if (v.id) {
      await laravelApiJson(
        `/api/v1/merchant/stores/${storeId}/products/${productId}/variants/${v.id}`,
        { method: 'PATCH', body: JSON.stringify(variantPayload(v)) },
      );
    } else {
      await laravelApiJson(`/api/v1/merchant/stores/${storeId}/products/${productId}/variants`, {
        method: 'POST',
        body: JSON.stringify(variantPayload(v)),
      });
    }
  }
}

export { formatLaravelError };
