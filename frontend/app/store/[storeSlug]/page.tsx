import type { Metadata } from 'next';
import {
  fetchStoreSSR,
  fetchProductsSSR,
  fetchCategoriesSSR,
  type ServerProduct,
  type ServerCategory,
} from '@/lib/server-api';
import type { StorefrontInitialData } from '@/pages/storefront/Storefront';
import StorefrontClientWrapper from './StorefrontClientWrapper';

interface Props {
  params: { storeSlug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const store = await fetchStoreSSR(params.storeSlug);
  if (!store) return { title: 'Store Not Found' };

  const settings = store.settings as Record<string, unknown>;
  const description =
    (settings?.description as string) ??
    `Shop the latest products at ${store.name}. Browse our collection and find great deals.`;

  return {
    title: store.name,
    description,
    openGraph: {
      title: store.name,
      description,
      images: store.logo_url ? [store.logo_url] : [],
      type: 'website',
    },
  };
}

function mapProduct(p: ServerProduct) {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    price: p.price,
    compareAtPrice: p.compare_at_price,
    images: p.images ?? [],
    description: p.description,
    shortDescription: p.short_description,
    tags: p.tags ?? [],
    category: p.category_id,
  };
}

function mapCategory(c: ServerCategory) {
  return {
    id: c.id,
    name: c.name,
    slug: c.slug,
    image: c.image_url,
    description: c.description,
  };
}

export default async function StorefrontPage({ params }: Props) {
  const [store, rawProducts, rawCategories] = await Promise.all([
    fetchStoreSSR(params.storeSlug),
    fetchProductsSSR(params.storeSlug),
    fetchCategoriesSSR(params.storeSlug),
  ]);

  const initialData: StorefrontInitialData | undefined = store
    ? {
        store: { ...store, settings: store.settings as unknown },
        products: rawProducts.map(mapProduct),
        categories: rawCategories.map(mapCategory),
      }
    : undefined;

  return <StorefrontClientWrapper initialData={initialData} />;
}
