import type { Metadata } from 'next';
import { fetchStoreSSR, fetchProductsSSR, fetchCategoriesSSR, type ServerProduct, type ServerCategory } from '@/lib/server-api';
import type { ProductListingInitialData } from '@/pages/storefront/ProductListing';
import ProductListingClientWrapper from './ProductListingClientWrapper';

interface Props {
  params: { storeSlug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const store = await fetchStoreSSR(params.storeSlug);
  if (!store) return { title: 'Products' };
  return {
    title: `Products — ${store.name}`,
    description: `Browse all products at ${store.name}.`,
    openGraph: { title: `Products — ${store.name}`, type: 'website' },
  };
}

function mapProduct(p: ServerProduct) {
  return { id: p.id, name: p.name, slug: p.slug, price: p.price, compareAtPrice: p.compare_at_price, images: p.images ?? [], tags: p.tags ?? [], category: p.category_id, shortDescription: p.short_description };
}
function mapCategory(c: ServerCategory) {
  return { id: c.id, name: c.name, slug: c.slug, image: c.image_url, description: c.description };
}

export default async function ProductsPage({ params }: Props) {
  const [store, rawProducts, rawCategories] = await Promise.all([
    fetchStoreSSR(params.storeSlug),
    fetchProductsSSR(params.storeSlug, 'limit=100'),
    fetchCategoriesSSR(params.storeSlug),
  ]);

  const initialData: ProductListingInitialData | undefined = store
    ? { store, products: rawProducts.map(mapProduct), categories: rawCategories.map(mapCategory) }
    : undefined;

  return <ProductListingClientWrapper initialData={initialData} />;
}
