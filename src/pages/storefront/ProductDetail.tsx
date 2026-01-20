// Product Detail Page - Fashion Style
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { ThemeProvider, applyTheme, getThemeOrDefault } from '@/themes';
import { Product, Category } from '@/themes/types';
import { FashionHeader } from '@/components/storefront/fashion/FashionHeader';
import { FashionFooter } from '@/components/storefront/fashion/FashionFooter';
import { FashionProductGrid } from '@/components/storefront/fashion/FashionProductGrid';
import { CartDrawer } from '@/components/storefront/common/CartDrawer';
import { WishlistDrawer } from '@/components/storefront/common/WishlistDrawer';
import { MegaMenu } from '@/components/storefront/common/MegaMenu';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { useCart } from '@/hooks/useCart';
import { Loader2, Heart, Share2, Truck, RotateCcw, ShieldCheck, Minus, Plus, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function ProductDetail() {
  const { storeSlug, productSlug } = useParams();
  const [store, setStore] = useState<any>(null);
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const { cartItems, addToCart } = useCart();

  useEffect(() => {
    if (storeSlug && productSlug) loadData();
  }, [storeSlug, productSlug]);

  useEffect(() => {
    if (store) {
      const themeId = (store.settings as any)?.themeId || 'fashion';
      applyTheme(getThemeOrDefault(themeId));
    }
  }, [store]);

  async function loadData() {
    setLoading(true);
    
    const { data: storeData } = await supabase
      .from('stores')
      .select('id, name, slug, logo_url, settings')
      .eq('slug', storeSlug)
      .single();

    if (!storeData) {
      setLoading(false);
      return;
    }
    setStore(storeData);

    // Load categories
    const { data: categoriesData } = await supabase
      .from('categories')
      .select('id, name, slug, image_url')
      .eq('store_id', storeData.id)
      .eq('is_active', true);

    if (categoriesData) {
      setCategories(categoriesData.map(c => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        image: c.image_url || undefined,
      })));
    }

    // Load product
    const { data: productData } = await supabase
      .from('products')
      .select('id, name, slug, price, compare_at_price, images, description, short_description, tags, category_id, info_sections')
      .eq('store_id', storeData.id)
      .eq('slug', productSlug)
      .single();

    if (productData) {
      setProduct({
        id: productData.id,
        name: productData.name,
        slug: productData.slug,
        price: productData.price,
        compareAtPrice: productData.compare_at_price || undefined,
        images: Array.isArray(productData.images) ? productData.images as string[] : [],
        description: productData.description || undefined,
        shortDescription: productData.short_description || undefined,
        tags: productData.tags || [],
        category: productData.category_id || undefined,
      });

      // Load related products
      const { data: relatedData } = await supabase
        .from('products')
        .select('id, name, slug, price, compare_at_price, images')
        .eq('store_id', storeData.id)
        .eq('is_active', true)
        .neq('id', productData.id)
        .limit(4);

      if (relatedData) {
        setRelatedProducts(relatedData.map(p => ({
          id: p.id,
          name: p.name,
          slug: p.slug,
          price: p.price,
          compareAtPrice: p.compare_at_price || undefined,
          images: Array.isArray(p.images) ? p.images as string[] : [],
        })));
      }
    }

    setLoading(false);
  }

  const handleAddToCart = () => {
    if (!product) return;
    for (let i = 0; i < quantity; i++) {
      addToCart({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.images[0] || '/placeholder.svg',
      });
    }
    setCartOpen(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!store || !product) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Product Not Found</h1>
          <Link to={`/store/${storeSlug}`} className="text-primary underline">Back to Store</Link>
        </div>
      </div>
    );
  }

  const images = product.images.length > 0 ? product.images : ['/placeholder.svg'];
  const hasDiscount = product.compareAtPrice && product.compareAtPrice > product.price;
  const discountPercent = hasDiscount 
    ? Math.round((1 - product.price / product.compareAtPrice!) * 100)
    : 0;

  return (
    <ThemeProvider>
      <div id="storefront-root" className="min-h-screen bg-background">
        <FashionHeader
          storeName={store.name}
          logoUrl={store.logo_url}
          storeSlug={store.slug}
          cartCount={cartItems.length}
          onCartClick={() => setCartOpen(true)}
          onWishlistClick={() => setWishlistOpen(true)}
          onMenuClick={() => setMegaMenuOpen(true)}
          categories={categories}
        />

        <main className="container mx-auto px-4 py-8">
          {/* Breadcrumb */}
          <nav className="text-sm text-muted-foreground mb-6">
            <Link to={`/store/${storeSlug}`} className="hover:text-foreground">Home</Link>
            <span className="mx-2">/</span>
            <Link to={`/store/${storeSlug}/products`} className="hover:text-foreground">Products</Link>
            <span className="mx-2">/</span>
            <span className="text-foreground">{product.name}</span>
          </nav>

          <div className="grid lg:grid-cols-2 gap-8 lg:gap-16">
            {/* Image Gallery */}
            <div className="space-y-4">
              {/* Main Image */}
              <div className="relative aspect-[3/4] bg-muted overflow-hidden">
                <img
                  src={images[currentImageIndex]}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
                
                {/* Navigation Arrows */}
                {images.length > 1 && (
                  <>
                    <button
                      onClick={() => setCurrentImageIndex(i => (i - 1 + images.length) % images.length)}
                      className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-background/80 hover:bg-background rounded-full"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      onClick={() => setCurrentImageIndex(i => (i + 1) % images.length)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-background/80 hover:bg-background rounded-full"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}

                {/* Discount Badge */}
                {hasDiscount && (
                  <span className="absolute top-4 left-4 bg-destructive text-destructive-foreground text-sm px-3 py-1 font-medium">
                    -{discountPercent}%
                  </span>
                )}
              </div>

              {/* Thumbnails */}
              {images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto">
                  {images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentImageIndex(index)}
                      className={cn(
                        "w-20 h-24 flex-shrink-0 overflow-hidden",
                        currentImageIndex === index ? "ring-2 ring-foreground" : "opacity-60 hover:opacity-100"
                      )}
                    >
                      <img src={image} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Info */}
            <div className="lg:py-4">
              <h1 className="text-2xl md:text-3xl font-bold mb-4">{product.name}</h1>

              {/* Price */}
              <div className="flex items-center gap-3 mb-6">
                <span className="text-2xl font-bold">${product.price.toFixed(2)}</span>
                {hasDiscount && (
                  <span className="text-lg text-muted-foreground line-through">
                    ${product.compareAtPrice!.toFixed(2)}
                  </span>
                )}
              </div>

              {/* Short Description */}
              {product.shortDescription && (
                <p className="text-muted-foreground mb-6">{product.shortDescription}</p>
              )}

              <Separator className="my-6" />

              {/* Quantity */}
              <div className="flex items-center gap-4 mb-6">
                <span className="text-sm font-medium uppercase tracking-wider">Quantity</span>
                <div className="flex items-center border">
                  <button
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    className="p-3 hover:bg-muted"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-12 text-center font-medium">{quantity}</span>
                  <button
                    onClick={() => setQuantity(q => q + 1)}
                    className="p-3 hover:bg-muted"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Add to Cart */}
              <div className="flex gap-3 mb-6">
                <Button
                  size="lg"
                  className="flex-1 rounded-none h-12"
                  onClick={handleAddToCart}
                >
                  Add to Bag — ${(product.price * quantity).toFixed(2)}
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="rounded-none h-12 px-4"
                  onClick={() => setIsWishlisted(!isWishlisted)}
                >
                  <Heart className={cn("h-5 w-5", isWishlisted && "fill-current")} />
                </Button>
                <Button size="lg" variant="outline" className="rounded-none h-12 px-4">
                  <Share2 className="h-5 w-5" />
                </Button>
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-3 gap-4 py-6 border-y">
                <div className="text-center">
                  <Truck className="h-5 w-5 mx-auto mb-1" />
                  <span className="text-xs">Free Shipping</span>
                </div>
                <div className="text-center">
                  <RotateCcw className="h-5 w-5 mx-auto mb-1" />
                  <span className="text-xs">Easy Returns</span>
                </div>
                <div className="text-center">
                  <ShieldCheck className="h-5 w-5 mx-auto mb-1" />
                  <span className="text-xs">Secure Checkout</span>
                </div>
              </div>

              {/* Accordion Info */}
              <Accordion type="single" collapsible className="mt-6">
                <AccordionItem value="description">
                  <AccordionTrigger className="text-sm uppercase tracking-wider">
                    Description
                  </AccordionTrigger>
                  <AccordionContent>
                    <div 
                      className="prose prose-sm max-w-none text-muted-foreground"
                      dangerouslySetInnerHTML={{ __html: product.description || 'No description available.' }}
                    />
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="shipping">
                  <AccordionTrigger className="text-sm uppercase tracking-wider">
                    Shipping & Returns
                  </AccordionTrigger>
                  <AccordionContent className="text-sm text-muted-foreground">
                    <p className="mb-2">• Free standard shipping on orders over $100</p>
                    <p className="mb-2">• Express shipping available</p>
                    <p>• Easy 30-day returns</p>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          </div>

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <FashionProductGrid
              products={relatedProducts}
              storeSlug={storeSlug!}
              title="You May Also Like"
              columns={4}
            />
          )}
        </main>

        <FashionFooter storeName={store.name} storeSlug={store.slug} />

        <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} storeSlug={storeSlug!} />
        <WishlistDrawer open={wishlistOpen} onClose={() => setWishlistOpen(false)} storeSlug={storeSlug!} />
        <MegaMenu open={megaMenuOpen} onClose={() => setMegaMenuOpen(false)} categories={categories} storeSlug={storeSlug!} />
      </div>
    </ThemeProvider>
  );
}
