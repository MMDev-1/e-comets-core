// Theme-aware Product Detail with Gallery, Variants, Reviews
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { isLaravelAuthEnabled } from '@/lib/laravelApi';
import { storefrontGetStore, storefrontGetProduct, storefrontGetProducts, storefrontGetCategories } from '@/lib/laravelStorefront';
import { ThemeProvider, applyTheme, getThemeOrDefault, ThemeId } from '@/themes';
import { Product, Category, ProductVariant } from '@/themes/types';
import { ThemeAwareHeader } from '@/components/storefront/headers/ThemeAwareHeader';
import { ThemedFooter } from '@/components/storefront/common/ThemedFooter';
import { CartDrawer } from '@/components/storefront/common/CartDrawer';
import { WishlistDrawer } from '@/components/storefront/common/WishlistDrawer';
import { getDemoContent } from '@/lib/demoContent';
import { CartProvider, useCart } from '@/hooks/useCart';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { 
  Loader2, Heart, Share2, Truck, RotateCcw, ShieldCheck, 
  Minus, Plus, ChevronLeft, ChevronRight, Star, Check,
  ZoomIn, Cpu, HardDrive, Battery, Monitor
} from 'lucide-react';

// Theme-specific components
import { BeautyIngredientHighlights, BeautyShadeFinder, BeautyCleanBadges } from '@/components/storefront/beauty/BeautyComponents';
import { FoodNutritionFacts, FoodDietaryBadges, FoodFreshnessIndicator } from '@/components/storefront/food/FoodComponents';
import { JewelryRingSizeGuide, JewelryCertification, JewelryTrustBadges, JewelryMaterialCare } from '@/components/storefront/jewelry/JewelryComponents';
import { HomeDimensionsGuide, HomeAssemblyInfo, HomeMaterialSwatches } from '@/components/storefront/home/HomeComponents';
import { KidsAgeFilter, KidsSafetyCertifications, KidsLearningTags, KidsProductWarning } from '@/components/storefront/kids/KidsComponents';
import { ElectronicsTechSpecs, ElectronicsCompatibilityChecker, ElectronicsWarrantyInfo, ElectronicsKeyFeatures } from '@/components/storefront/electronics/ElectronicsProductComponents';
import { FashionSizeGuide, FashionCustomerFit, FashionStyleTags, FashionSustainability } from '@/components/storefront/fashion/FashionProductComponents';

function ProductDetailContent() {
  const { storeSlug, productSlug } = useParams();
  const [store, setStore] = useState<any>(null);
  const [product, setProduct] = useState<Product | null>(null);
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [zoomOpen, setZoomOpen] = useState(false);
  const { cartItems, addToCart } = useCart();

  const themeId = ((store?.settings as Record<string, unknown>)?.themeId as ThemeId) || 'fashion';
  const demoContent = getDemoContent(themeId);

  useEffect(() => {
    if (storeSlug && productSlug) loadData();
  }, [storeSlug, productSlug]);

  useEffect(() => {
    if (store) {
      applyTheme(getThemeOrDefault(themeId));
    }
  }, [store, themeId]);

  async function loadData() {
    setLoading(true);

    if (isLaravelAuthEnabled()) {
      try {
        const [s, cats, p] = await Promise.all([
          storefrontGetStore(storeSlug!),
          storefrontGetCategories(storeSlug!),
          storefrontGetProduct(storeSlug!, productSlug!),
        ]);

        setStore({
          id: s.id,
          name: s.name,
          slug: s.slug,
          logo_url: s.logo_url,
          settings: s.settings ?? {},
        });

        setCategories(cats.map(c => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          image: c.image_url ?? undefined,
        })));

        setProduct({
          id: p.id,
          name: p.name,
          slug: p.slug,
          price: p.price,
          compareAtPrice: p.compare_at_price ?? undefined,
          images: Array.isArray(p.images) ? p.images : [],
          description: p.description ?? undefined,
          shortDescription: p.short_description ?? undefined,
          tags: p.tags ?? [],
          category: p.category_id ?? undefined,
        });

        if (p.variants && p.variants.length > 0) {
          setVariants(p.variants.map(v => ({
            id: v.id,
            name: v.name,
            price: v.price ?? undefined,
            sku: v.sku ?? undefined,
            quantity: v.quantity,
            options: v.options ?? undefined,
            image: v.image_url ?? undefined,
          })));
        }

        // Related products: fetch and exclude current
        const related = await storefrontGetProducts(storeSlug!, { per_page: 5 });
        const filtered = related.data.filter(r => r.id !== p.id).slice(0, 4);
        setRelatedProducts(filtered.map(r => ({
          id: r.id,
          name: r.name,
          slug: r.slug,
          price: r.price,
          compareAtPrice: r.compare_at_price ?? undefined,
          images: Array.isArray(r.images) ? r.images : [],
        })));
      } catch {
        // product/store not found
      }
      setLoading(false);
      return;
    }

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

      // Load variants
      const { data: variantsData } = await supabase
        .from('product_variants')
        .select('*')
        .eq('product_id', productData.id)
        .eq('is_active', true);

      if (variantsData && variantsData.length > 0) {
        setVariants(variantsData.map(v => ({
          id: v.id,
          name: v.name,
          price: v.price || undefined,
          sku: v.sku || undefined,
          quantity: v.quantity || 0,
          options: v.options as Record<string, string> || undefined,
          image: v.image_url || undefined,
        })));
      }

      // Load related products
      const { data: relatedData } = await supabase
        .from('products')
        .select('id, name, slug, price, compare_at_price, images')
        .eq('store_id', storeData.id)
        .eq('is_active', true)
        .neq('id', productData.id)
        .limit(4);

      if (relatedData && relatedData.length > 0) {
        setRelatedProducts(relatedData.map(p => ({
          id: p.id,
          name: p.name,
          slug: p.slug,
          price: p.price,
          compareAtPrice: p.compare_at_price || undefined,
          images: Array.isArray(p.images) ? p.images as string[] : [],
        })));
      } else {
        // No related products - don't show demo, just leave empty
        // Since we found a real product, store has products, so no demos
        setRelatedProducts([]);
      }
    } else {
      // Product not found - check if store has ANY products
      const { count } = await supabase
        .from('products')
        .select('id', { count: 'exact', head: true })
        .eq('store_id', storeData.id)
        .eq('is_active', true);
      
      if (count && count > 0) {
        // Store has products but this specific product wasn't found
        // Show not found state instead of demo
        setProduct(null);
        setRelatedProducts([]);
      } else {
        // Store has zero products - show demo for preview purposes only
        const demoProduct = demoContent.products[0];
        setProduct({
          id: demoProduct.id,
          name: demoProduct.name,
          slug: demoProduct.slug,
          price: demoProduct.price,
          compareAtPrice: demoProduct.compareAtPrice,
          images: demoProduct.images,
          tags: demoProduct.tags,
        });
        setRelatedProducts(demoContent.products.slice(1, 5).map(p => ({
          id: p.id,
          name: p.name,
          slug: p.slug,
          price: p.price,
          compareAtPrice: p.compareAtPrice,
          images: p.images,
        })));
      }
    }

    setLoading(false);
  }

  const handleAddToCart = () => {
    if (!product) return;
    const price = selectedVariant?.price || product.price;
    const image = selectedVariant?.image || product.images[0] || '/placeholder.svg';
    const name = selectedVariant ? `${product.name} - ${selectedVariant.name}` : product.name;
    
    for (let i = 0; i < quantity; i++) {
      addToCart({ id: `${product.id}-${selectedVariant?.id || 'default'}`, name, price, image });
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
  const currentPrice = selectedVariant?.price || product.price;
  const hasDiscount = product.compareAtPrice && product.compareAtPrice > currentPrice;
  const discountPercent = hasDiscount ? Math.round((1 - currentPrice / product.compareAtPrice!) * 100) : 0;

  // Demo reviews
  const reviews = [
    { id: '1', author: 'Sarah M.', rating: 5, title: 'Absolutely love it!', content: 'Great quality and fits perfectly. Will definitely buy again.', date: '2 weeks ago' },
    { id: '2', author: 'James K.', rating: 4, title: 'Good value', content: 'Nice product for the price. Shipping was fast too.', date: '1 month ago' },
    { id: '3', author: 'Emma L.', rating: 5, title: 'Exceeded expectations', content: 'Better than I expected. The material is high quality.', date: '1 month ago' },
  ];

  const averageRating = 4.7;
  const totalReviews = 234;

  return (
    <ThemeProvider initialThemeId={themeId}>
      <div id="storefront-root" className="min-h-screen bg-background">
        <ThemeAwareHeader
          storeName={store.name}
          logoUrl={store.logo_url}
          storeSlug={store.slug}
          themeId={themeId}
          cartCount={cartItems.length}
          storeId={store.id}
          onCartClick={() => setCartOpen(true)}
          onWishlistClick={() => setWishlistOpen(true)}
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
              <div 
                className="relative aspect-square bg-muted overflow-hidden rounded-lg cursor-zoom-in group"
                onClick={() => setZoomOpen(true)}
              >
                <img
                  src={images[currentImageIndex]}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
                
                {/* Navigation Arrows */}
                {images.length > 1 && (
                  <>
                    <button
                      onClick={(e) => { e.stopPropagation(); setCurrentImageIndex(i => (i - 1 + images.length) % images.length); }}
                      className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-background/80 hover:bg-background rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); setCurrentImageIndex(i => (i + 1) % images.length); }}
                      className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-background/80 hover:bg-background rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}

                {/* Badges */}
                <div className="absolute top-4 left-4 flex flex-col gap-2">
                  {hasDiscount && (
                    <Badge className="bg-destructive text-destructive-foreground">-{discountPercent}%</Badge>
                  )}
                  {product.tags?.[0] && (
                    <Badge variant="secondary">{product.tags[0]}</Badge>
                  )}
                </div>

                {/* Zoom Icon */}
                <div className="absolute bottom-4 right-4 p-2 bg-background/80 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                  <ZoomIn className="h-5 w-5" />
                </div>
              </div>

              {/* Thumbnails */}
              {images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentImageIndex(index)}
                      className={cn(
                        "w-20 h-20 flex-shrink-0 overflow-hidden rounded-md",
                        currentImageIndex === index ? "ring-2 ring-primary" : "opacity-60 hover:opacity-100"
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
              <h1 
                className="text-2xl md:text-3xl font-bold mb-2"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {product.name}
              </h1>

              {/* Rating */}
              <div className="flex items-center gap-2 mb-4">
                <div className="flex items-center">
                  {Array(5).fill(0).map((_, i) => (
                    <Star 
                      key={i} 
                      className={cn(
                        "h-4 w-4",
                        i < Math.floor(averageRating) ? "fill-primary text-primary" : "text-muted-foreground"
                      )} 
                    />
                  ))}
                </div>
                <span className="text-sm text-muted-foreground">
                  {averageRating} ({totalReviews} reviews)
                </span>
              </div>

              {/* Price */}
              <div className="flex items-center gap-3 mb-6">
                <span className="text-3xl font-bold">${currentPrice.toFixed(2)}</span>
                {hasDiscount && (
                  <span className="text-xl text-muted-foreground line-through">
                    ${product.compareAtPrice!.toFixed(2)}
                  </span>
                )}
                {hasDiscount && (
                  <Badge variant="destructive">Save {discountPercent}%</Badge>
                )}
              </div>

              {/* Short Description */}
              {product.shortDescription && (
                <p className="text-muted-foreground mb-6">{product.shortDescription}</p>
              )}

              <Separator className="my-6" />

              {/* Variants */}
              {variants.length > 0 && (
                <div className="mb-6">
                  <label className="text-sm font-medium uppercase tracking-wider mb-3 block">
                    Select Option
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {variants.map((variant) => (
                      <Button
                        key={variant.id}
                        variant={selectedVariant?.id === variant.id ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setSelectedVariant(variant)}
                        disabled={variant.quantity === 0}
                        className="relative"
                      >
                        {variant.name}
                        {selectedVariant?.id === variant.id && (
                          <Check className="h-3 w-3 ml-1" />
                        )}
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity */}
              <div className="flex items-center gap-4 mb-6">
                <span className="text-sm font-medium uppercase tracking-wider">Quantity</span>
                <div className="flex items-center border rounded-md">
                  <button
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    className="p-3 hover:bg-muted transition-colors"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-12 text-center font-medium">{quantity}</span>
                  <button
                    onClick={() => setQuantity(q => q + 1)}
                    className="p-3 hover:bg-muted transition-colors"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Add to Cart */}
              <div className="flex gap-3 mb-6">
                <Button size="lg" className="flex-1 h-12" onClick={handleAddToCart}>
                  Add to Bag — ${(currentPrice * quantity).toFixed(2)}
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="h-12 px-4"
                  onClick={() => setIsWishlisted(!isWishlisted)}
                >
                  <Heart className={cn("h-5 w-5", isWishlisted && "fill-destructive text-destructive")} />
                </Button>
                <Button size="lg" variant="outline" className="h-12 px-4">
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

              {/* Theme-Specific Content */}
              {themeId === 'cosmetics' && (
                <div className="space-y-6 mt-6">
                  <BeautyCleanBadges badges={['cruelty-free', 'vegan', 'paraben-free']} />
                  <BeautyIngredientHighlights 
                    ingredients={[
                      { name: 'Hyaluronic Acid', benefit: 'Deep hydration' },
                      { name: 'Vitamin C', benefit: 'Brightening' },
                      { name: 'Niacinamide', benefit: 'Pore refining' },
                      { name: 'Retinol', benefit: 'Anti-aging' },
                    ]}
                  />
                </div>
              )}

              {themeId === 'food' && (
                <div className="space-y-6 mt-6">
                  <FoodDietaryBadges badges={['organic', 'non-gmo', 'gluten-free']} />
                  <FoodFreshnessIndicator 
                    bestBefore="2026-02-15"
                    origin="California, USA"
                  />
                  <FoodNutritionFacts
                    servingSize="1 cup (240ml)"
                    servingsPerContainer={4}
                    calories={120}
                    facts={[
                      { name: 'Total Fat', value: '2', unit: 'g', dailyValue: 3 },
                      { name: 'Sodium', value: '140', unit: 'mg', dailyValue: 6 },
                      { name: 'Total Carb.', value: '22', unit: 'g', dailyValue: 8 },
                      { name: 'Protein', value: '4', unit: 'g' },
                    ]}
                  />
                </div>
              )}

              {themeId === 'home' && (
                <div className="space-y-6 mt-6">
                  <HomeDimensionsGuide
                    dimensions={[
                      { label: 'Width', value: '72', unit: 'inches' },
                      { label: 'Depth', value: '36', unit: 'inches' },
                      { label: 'Height', value: '32', unit: 'inches' },
                    ]}
                    weight="85 lbs"
                  />
                  <HomeAssemblyInfo
                    assemblyRequired={true}
                    estimatedTime="45-60 min"
                    difficulty="moderate"
                    toolsNeeded={['Phillips screwdriver', 'Allen wrench (included)']}
                    includesHardware={true}
                  />
                </div>
              )}

              {themeId === 'toys' && (
                <div className="space-y-6 mt-6">
                  <KidsProductWarning
                    chokeHazard={true}
                    supervisionRequired={false}
                    smallParts={true}
                    ageWarning="Not suitable for children under 3 years"
                  />
                  <KidsSafetyCertifications
                    certifications={['ASTM', 'CPSC', 'non-toxic', 'bpa-free']}
                  />
                  <KidsLearningTags skills={['creativity', 'motor-skills', 'problem-solving']} />
                </div>
              )}

              {themeId === 'electronics' && (
                <div className="space-y-6 mt-6">
                  <ElectronicsKeyFeatures
                    features={[
                      { icon: <Cpu className="h-5 w-5 text-primary" />, title: 'Fast Processor', description: 'Latest gen chip', value: 'M3 Pro' },
                      { icon: <HardDrive className="h-5 w-5 text-primary" />, title: 'Storage', description: 'SSD included', value: '512GB' },
                      { icon: <Battery className="h-5 w-5 text-primary" />, title: 'Battery', description: 'All-day power', value: '18hr' },
                      { icon: <Monitor className="h-5 w-5 text-primary" />, title: 'Display', description: 'Retina XDR', value: '14.2"' },
                    ]}
                  />
                  <ElectronicsWarrantyInfo
                    warrantyLength="1 Year"
                    warrantyType="limited"
                    coverage={[
                      'Manufacturing defects',
                      'Hardware malfunctions',
                      'Battery replacement (under 80% capacity)',
                    ]}
                    exclusions={['Accidental damage', 'Water damage', 'Unauthorized repairs']}
                    extendedOptions={[
                      { length: '2 Years', price: 149 },
                      { length: '3 Years', price: 249 },
                    ]}
                  />
                </div>
              )}

              {themeId === 'health' && (
                <div className="space-y-6 mt-6">
                  <JewelryTrustBadges />
                  <JewelryMaterialCare
                    material="18K White Gold"
                    purity="750"
                    weight="4.2g"
                    gemstones={[
                      { name: 'Diamond', carat: '0.75ct' },
                    ]}
                    careInstructions={[
                      'Store in a soft pouch or jewelry box',
                      'Remove before swimming or bathing',
                      'Clean with mild soap and soft brush',
                      'Professional cleaning recommended yearly',
                    ]}
                  />
                </div>
              )}

              {themeId === 'fashion' && (
                <div className="space-y-6 mt-6">
                  <FashionStyleTags 
                    tags={['casual', 'streetwear']} 
                    occasions={['Weekend', 'Travel', 'Everyday']}
                  />
                  <FashionCustomerFit
                    fitData={[
                      { rating: 'runs-small', count: 45 },
                      { rating: 'true-to-size', count: 180 },
                      { rating: 'runs-large', count: 25 },
                    ]}
                    sizePurchased={[
                      { size: 'M', count: 89 },
                      { size: 'L', count: 76 },
                      { size: 'S', count: 54 },
                    ]}
                    totalReviews={250}
                  />
                  <FashionSustainability
                    materials={[
                      { name: 'Organic Cotton', percentage: 65, sustainable: true },
                      { name: 'Recycled Polyester', percentage: 30, sustainable: true },
                      { name: 'Elastane', percentage: 5 },
                    ]}
                    certifications={['GOTS Certified', 'Fair Trade', 'OEKO-TEX']}
                  />
                </div>
              )}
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
                  <AccordionContent className="text-sm text-muted-foreground space-y-2">
                    <p>• Free standard shipping on orders over $100</p>
                    <p>• Express shipping available (2-3 business days)</p>
                    <p>• Easy 30-day returns on unworn items</p>
                    <p>• Free exchanges on all orders</p>
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="care">
                  <AccordionTrigger className="text-sm uppercase tracking-wider">
                    Care Instructions
                  </AccordionTrigger>
                  <AccordionContent className="text-sm text-muted-foreground space-y-2">
                    <p>• Machine wash cold with similar colors</p>
                    <p>• Do not bleach</p>
                    <p>• Tumble dry low</p>
                    <p>• Iron on low heat if needed</p>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          </div>

          {/* Reviews Section */}
          <section className="mt-16">
            <Tabs defaultValue="reviews" className="w-full">
              <TabsList className="w-full justify-start border-b rounded-none h-auto p-0 bg-transparent">
                <TabsTrigger 
                  value="reviews" 
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:shadow-none"
                >
                  Reviews ({totalReviews})
                </TabsTrigger>
                <TabsTrigger 
                  value="qa"
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:shadow-none"
                >
                  Q&A
                </TabsTrigger>
              </TabsList>

              <TabsContent value="reviews" className="mt-8">
                <div className="grid md:grid-cols-3 gap-8">
                  {/* Rating Summary */}
                  <div className="md:col-span-1">
                    <div className="text-center mb-6">
                      <div className="text-5xl font-bold mb-2">{averageRating}</div>
                      <div className="flex items-center justify-center mb-2">
                        {Array(5).fill(0).map((_, i) => (
                          <Star key={i} className={cn("h-5 w-5", i < Math.floor(averageRating) ? "fill-primary text-primary" : "text-muted-foreground")} />
                        ))}
                      </div>
                      <p className="text-sm text-muted-foreground">Based on {totalReviews} reviews</p>
                    </div>

                    {/* Rating Breakdown */}
                    <div className="space-y-2">
                      {[5, 4, 3, 2, 1].map((stars) => (
                        <div key={stars} className="flex items-center gap-2">
                          <span className="text-sm w-8">{stars}★</span>
                          <Progress value={stars === 5 ? 75 : stars === 4 ? 18 : stars === 3 ? 5 : 2} className="flex-1" />
                          <span className="text-sm text-muted-foreground w-8">{stars === 5 ? '75%' : stars === 4 ? '18%' : stars === 3 ? '5%' : '2%'}</span>
                        </div>
                      ))}
                    </div>

                    <Button variant="outline" className="w-full mt-6">
                      Write a Review
                    </Button>
                  </div>

                  {/* Reviews List */}
                  <div className="md:col-span-2 space-y-6">
                    {reviews.map((review) => (
                      <div key={review.id} className="border-b pb-6">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-3">
                            <Avatar>
                              <AvatarFallback>{review.author[0]}</AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium">{review.author}</p>
                              <div className="flex items-center gap-2">
                                <div className="flex">
                                  {Array(5).fill(0).map((_, i) => (
                                    <Star key={i} className={cn("h-3 w-3", i < review.rating ? "fill-primary text-primary" : "text-muted-foreground")} />
                                  ))}
                                </div>
                                <Badge variant="outline" className="text-xs">Verified Purchase</Badge>
                              </div>
                            </div>
                          </div>
                          <span className="text-sm text-muted-foreground">{review.date}</span>
                        </div>
                        <h4 className="font-semibold mb-1">{review.title}</h4>
                        <p className="text-muted-foreground">{review.content}</p>
                      </div>
                    ))}
                    
                    <Button variant="outline" className="w-full">
                      Load More Reviews
                    </Button>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="qa" className="mt-8">
                <div className="text-center py-12">
                  <p className="text-muted-foreground mb-4">No questions yet. Be the first to ask!</p>
                  <Button variant="outline">Ask a Question</Button>
                </div>
              </TabsContent>
            </Tabs>
          </section>

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <section className="mt-16">
              <h2 
                className="text-2xl font-bold mb-8"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                You May Also Like
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                {relatedProducts.map((p) => (
                  <Link key={p.id} to={`/store/${storeSlug}/product/${p.slug}`} className="group">
                    <div className="aspect-[3/4] bg-muted rounded-sm overflow-hidden mb-3">
                      <img 
                        src={p.images[0] || '/placeholder.svg'} 
                        alt={p.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <h3 className="text-sm font-medium line-clamp-1 group-hover:underline">{p.name}</h3>
                    <p className="text-sm font-semibold">${p.price.toFixed(2)}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </main>

        <ThemedFooter storeName={store.name} storeSlug={store.slug} themeId={themeId} />

        <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} storeSlug={storeSlug!} />
        <WishlistDrawer open={wishlistOpen} onClose={() => setWishlistOpen(false)} storeSlug={storeSlug!} />
      </div>

      {/* Image Zoom Modal */}
      {zoomOpen && (
        <div 
          className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm flex items-center justify-center"
          onClick={() => setZoomOpen(false)}
        >
          <button 
            className="absolute top-4 right-4 p-2 hover:bg-muted rounded-full"
            onClick={() => setZoomOpen(false)}
          >
            <ChevronLeft className="h-6 w-6 rotate-45" />
          </button>
          <img 
            src={images[currentImageIndex]} 
            alt={product.name}
            className="max-w-[90vw] max-h-[90vh] object-contain"
          />
          {images.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
              {images.map((_, i) => (
                <button
                  key={i}
                  onClick={(e) => { e.stopPropagation(); setCurrentImageIndex(i); }}
                  className={cn(
                    "w-2 h-2 rounded-full transition-colors",
                    currentImageIndex === i ? "bg-primary" : "bg-muted-foreground/50"
                  )}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </ThemeProvider>
  );
}

export default function ProductDetail() {
  const { storeSlug } = useParams();
  
  return (
    <CartProvider storeSlug={storeSlug}>
      <ProductDetailContent />
    </CartProvider>
  );
}
