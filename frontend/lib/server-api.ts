/**
 * Server-side API client for use in Next.js Server Components only.
 * Uses native fetch() with Next.js cache controls.
 * Do NOT import this in 'use client' files.
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000/api';

async function serverFetch<T>(path: string, revalidate = 60): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      next: { revalidate },
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    return res.json() as Promise<T>;
  } catch {
    return null;
  }
}

// ─── Storefront ───────────────────────────────────────────────────────────────

export interface ServerStore {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  settings: Record<string, unknown>;
  is_active: boolean;
  subscription_status: string;
  trial_ends_at: string | null;
}

export interface ServerProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  compare_at_price?: number;
  images: string[];
  description?: string;
  short_description?: string;
  tags: string[];
  category_id?: string;
  stock_quantity?: number;
  variants?: ServerVariant[];
}

export interface ServerVariant {
  id: string;
  name: string;
  price?: number;
  sku?: string;
  quantity: number;
  options?: Record<string, string>;
  image_url?: string;
}

export interface ServerCategory {
  id: string;
  name: string;
  slug: string;
  image_url?: string;
  description?: string;
}

export async function fetchStoreSSR(storeSlug: string): Promise<ServerStore | null> {
  return serverFetch<ServerStore>(`/storefront/${storeSlug}/store`, 30);
}

export async function fetchProductsSSR(storeSlug: string, params?: string): Promise<ServerProduct[]> {
  const result = await serverFetch<ServerProduct[]>(
    `/storefront/${storeSlug}/products?limit=20${params ? `&${params}` : ''}`,
    60,
  );
  return result ?? [];
}

export async function fetchCategoriesSSR(storeSlug: string): Promise<ServerCategory[]> {
  const result = await serverFetch<ServerCategory[]>(`/storefront/${storeSlug}/categories`, 120);
  return result ?? [];
}

export async function fetchProductSSR(storeSlug: string, productSlug: string): Promise<ServerProduct | null> {
  return serverFetch<ServerProduct>(`/storefront/${storeSlug}/products/${productSlug}`, 60);
}
