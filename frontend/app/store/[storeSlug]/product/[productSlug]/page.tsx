import type { Metadata } from 'next';
import {
  fetchStoreSSR,
  fetchProductSSR,
  fetchProductsSSR,
  fetchCategoriesSSR,
  type ServerProduct,
  type ServerCategory,
  type ServerVariant,
} from '@/lib/server-api';
import type { ProductDetailInitialData } from '@/pages/storefront/ProductDetail';
import ProductDetailClientWrapper from './ProductDetailClientWrapper';

interface Props {
  params: { storeSlug: string; productSlug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [store, product] = await Promise.all([
    fetchStoreSSR(params.storeSlug),
    fetchProductSSR(params.storeSlug, params.productSlug),
  ]);
  if (!product) return { title: 'Product Not Found' };
  const storeName = store?.name ?? '';
  const description = product.short_description ?? product.description ?? `Buy ${product.name} at ${storeName}.`;
  const image = product.images?.[0];
  return {
    title: `${product.name} — ${storeName}`,
    description,
    openGraph: {
      title: `${product.name} — ${storeName}`,
      description,
      images: image ? [image] : [],
      type: 'website',
    },
  };
}

function mapProduct(p: ServerProduct) {
  return {
    id: p.id, name: p.name, slug: p.slug, price: p.price,
    compareAtPrice: p.compare_at_price, images: p.images ?? [],
    description: p.description, shortDescription: p.short_description,
    tags: p.tags ?? [], category: p.category_id,
  };
}
function mapVariant(v: ServerVariant) {
  return { id: v.id, name: v.name, price: v.price, sku: v.sku, quantity: v.quantity, options: v.options, image: v.image_url };
}
function mapCategory(c: ServerCategory) {
  return { id: c.id, name: c.name, slug: c.slug, image: c.image_url, description: c.description };
}

export default async function ProductDetailPage({ params }: Props) {
  const [store, productData, rawRelated, rawCategories] = await Promise.all([
    fetchStoreSSR(params.storeSlug),
    fetchProductSSR(params.storeSlug, params.productSlug),
    fetchProductsSSR(params.storeSlug, 'limit=4'),
    fetchCategoriesSSR(params.storeSlug),
  ]);

  const initialData: ProductDetailInitialData | undefined =
    store && productData
      ? {
          store,
          product: mapProduct(productData),
          variants: (productData.variants ?? []).map(mapVariant),
          relatedProducts: rawRelated
            .filter((p) => p.id !== productData.id)
            .slice(0, 4)
            .map(mapProduct),
          categories: rawCategories.map(mapCategory),
        }
      : undefined;

  return <ProductDetailClientWrapper initialData={initialData} />;
}
