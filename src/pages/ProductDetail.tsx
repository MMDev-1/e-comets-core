import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCart } from '@/hooks/useCart';
import { useRecentlyViewed } from '@/hooks/useRecentlyViewed';
import { useAIRecommendations } from '@/hooks/useAIRecommendations';
import { 
  Minus, Plus, Heart, Package, ChevronRight, Check, Truck, RotateCcw, Shield, 
  ShoppingBag, ChevronDown, Menu, Search, User, X, Star, Sparkles, Share2,
  Zap, Award, Clock
} from 'lucide-react';
import { ThemeId, applyThemeToDocument, getThemeConfig } from '@/lib/themes';
import { fetchPriceRules, applyPriceRule, AppliedPrice } from '@/lib/priceRules';
import { toast } from 'sonner';
import { SizeGuideModal } from '@/components/storefront/SizeGuideModal';
import { ImageZoom } from '@/components/storefront/ImageZoom';
import { RecentlyViewedProducts } from '@/components/storefront/RecentlyViewedProducts';
import { StickyAddToCart } from '@/components/storefront/StickyAddToCart';
import { CartDrawer } from '@/components/storefront/CartDrawer';
import { WhatsAppProductInquiry } from '@/components/storefront/WhatsAppButtons';
import { AIRecommendations } from '@/components/storefront/sections/AIRecommendations';
import { motion, AnimatePresence } from 'framer-motion';

interface InfoSectionData {
  label: string;
  content: string;
}

interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string | null;
  description: string | null;
  short_description: string | null;
  price: number;
  compare_at_price: number | null;
  quantity: number;
  images: string[];
  is_featured: boolean;
  tags: string[];
  category_id: string | null;
  info_sections: InfoSectionData[] | null;
  meta_title: string | null;
  meta_description: string | null;
  appliedPrice?: AppliedPrice;
}

interface ProductVariant {
  id: string;
  name: string;
  price: number | null;
  compare_at_price: number | null;
  quantity: number;
  sku: string | null;
  options: Record<string, string> | null;
  image_url: string | null;
  is_active: boolean;
}

interface RelatedProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  compare_at_price: number | null;
  images: string[];
  short_description?: string | null;
}

// Collapsible Section Component
function InfoSection({ 
  number, 
  title, 
  children, 
  defaultOpen = false,
  icon: Icon
}: { 
  number: string; 
  title: string; 
  children: React.ReactNode;
  defaultOpen?: boolean;
  icon?: any;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  
  return (
    <div className="border-t border-border/30">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between py-5 text-left group"
      >
        <div className="flex items-center gap-4">
          <span className="text-xs text-muted-foreground font-mono">{number}</span>
          <div className="flex items-center gap-2">
            {Icon && <Icon className="h-4 w-4 text-muted-foreground" />}
            <span className="text-xs font-semibold uppercase tracking-wider text-foreground group-hover:text-muted-foreground transition-colors">
              {title}
            </span>
          </div>
        </div>
        <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="pb-6 text-sm text-muted-foreground leading-relaxed">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function ProductDetail() {
  const { storeSlug, productSlug } = useParams();
  const navigate = useNavigate();
  const { addToCart, cartItems, isDrawerOpen, closeDrawer, updateQuantity, removeFromCart, openDrawer } = useCart();
  const { addToRecentlyViewed } = useRecentlyViewed(storeSlug);
  const [product, setProduct] = useState<Product | null>(null);
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<RelatedProduct[]>([]);
  const [allProducts, setAllProducts] = useState<RelatedProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [themeId, setThemeId] = useState<ThemeId>('fashion');
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [storeName, setStoreName] = useState('');
  const [storeWhatsApp, setStoreWhatsApp] = useState('');
  const [storeId, setStoreId] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  
  // AI Recommendations hook
  const { recommendations: aiRecommendations, loading: aiLoading } = useAIRecommendations(
    product ? { 
      id: product.id, 
      name: product.name, 
      slug: product.slug, 
      price: product.price, 
      compare_at_price: product.compare_at_price, 
      images: product.images 
    } : null,
    allProducts,
    storeSlug || ''
  );

  useEffect(() => {
    if (storeSlug && productSlug) fetchProduct();
    return () => { 
      document.documentElement.removeAttribute('style');
      const productScript = document.querySelector('script[type="application/ld+json"][data-product]');
      if (productScript) productScript.remove();
      const breadcrumbScript = document.querySelector('script[type="application/ld+json"][data-breadcrumb]');
      if (breadcrumbScript) breadcrumbScript.remove();
      const canonicalLink = document.querySelector('link[rel="canonical"]');
      if (canonicalLink) canonicalLink.remove();
    };
  }, [storeSlug, productSlug]);

  async function fetchProduct() {
    const { data: store } = await supabase.from('stores').select('id, theme, name, settings').eq('slug', storeSlug).eq('is_active', true).maybeSingle();
    if (!store) { setLoading(false); return; }

    setThemeId(store.theme as ThemeId);
    setStoreName(store.name);
    setStoreId(store.id);
    const settings = store.settings as { contactInfo?: { whatsapp?: string } } | null;
    setStoreWhatsApp(settings?.contactInfo?.whatsapp || '');
    applyThemeToDocument(store.theme as ThemeId, false);

    const { data } = await supabase.from('products').select('*').eq('store_id', store.id).eq('slug', productSlug).eq('is_active', true).maybeSingle();
    if (data) {
      const priceRules = await fetchPriceRules(store.id);
      const appliedPrice = applyPriceRule(
        { id: data.id, price: data.price, compare_at_price: data.compare_at_price, category_id: data.category_id },
        priceRules
      );

      const infoSections = Array.isArray(data.info_sections) 
        ? (data.info_sections as unknown as InfoSectionData[]) 
        : [];
      const prod = { 
        ...data, 
        images: (data.images as string[]) || [], 
        tags: (data.tags as string[]) || [],
        info_sections: infoSections,
        sku: data.sku,
        meta_title: data.meta_title,
        meta_description: data.meta_description,
        appliedPrice,
      };
      setProduct(prod);

      // SEO Meta tags
      const seoTitle = data.meta_title || data.name;
      const seoDescription = data.meta_description || data.short_description || data.description?.substring(0, 160) || '';
      const canonicalUrl = `${window.location.origin}/store/${storeSlug}/product/${data.slug}`;
      const productImage = prod.images[0] || '';
      
      document.title = `${seoTitle} | ${store.name}`;
      
      const updateMetaTag = (name: string, content: string, isProperty = false) => {
        const attr = isProperty ? 'property' : 'name';
        let tag = document.querySelector(`meta[${attr}="${name}"]`);
        if (!tag) {
          tag = document.createElement('meta');
          tag.setAttribute(attr, name);
          document.head.appendChild(tag);
        }
        tag.setAttribute('content', content);
      };

      let canonicalLink = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
      if (!canonicalLink) {
        canonicalLink = document.createElement('link');
        canonicalLink.setAttribute('rel', 'canonical');
        document.head.appendChild(canonicalLink);
      }
      canonicalLink.setAttribute('href', canonicalUrl);

      updateMetaTag('description', seoDescription);
      updateMetaTag('og:title', seoTitle, true);
      updateMetaTag('og:description', seoDescription, true);
      updateMetaTag('og:type', 'product', true);
      updateMetaTag('og:url', canonicalUrl, true);
      if (productImage) updateMetaTag('og:image', productImage, true);
      updateMetaTag('twitter:card', 'summary_large_image');
      updateMetaTag('twitter:title', seoTitle);
      updateMetaTag('twitter:description', seoDescription);
      if (productImage) updateMetaTag('twitter:image', productImage);
      
      const productStructuredData = {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: data.name,
        description: seoDescription,
        sku: data.sku || data.id,
        image: prod.images,
        offers: {
          '@type': 'Offer',
          price: data.price,
          priceCurrency: 'USD',
          availability: data.quantity > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
          url: canonicalUrl,
        },
      };
      
      const breadcrumbStructuredData = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${window.location.origin}/store/${storeSlug}` },
          { '@type': 'ListItem', position: 2, name: 'Shop', item: `${window.location.origin}/store/${storeSlug}/products` },
          { '@type': 'ListItem', position: 3, name: data.name, item: canonicalUrl },
        ],
      };
      
      let productScriptTag = document.querySelector('script[type="application/ld+json"][data-product]');
      if (!productScriptTag) {
        productScriptTag = document.createElement('script');
        productScriptTag.setAttribute('type', 'application/ld+json');
        productScriptTag.setAttribute('data-product', 'true');
        document.head.appendChild(productScriptTag);
      }
      productScriptTag.textContent = JSON.stringify(productStructuredData);

      let breadcrumbScriptTag = document.querySelector('script[type="application/ld+json"][data-breadcrumb]');
      if (!breadcrumbScriptTag) {
        breadcrumbScriptTag = document.createElement('script');
        breadcrumbScriptTag.setAttribute('type', 'application/ld+json');
        breadcrumbScriptTag.setAttribute('data-breadcrumb', 'true');
        document.head.appendChild(breadcrumbScriptTag);
      }
      breadcrumbScriptTag.textContent = JSON.stringify(breadcrumbStructuredData);

      addToRecentlyViewed({
        id: data.id,
        name: data.name,
        slug: data.slug,
        price: data.price,
        image: prod.images[0] || '',
        storeSlug: storeSlug!,
      });

      const { data: variantsData } = await supabase.from('product_variants').select('*').eq('product_id', data.id).eq('is_active', true).order('name');
      if (variantsData?.length) {
        const mapped = variantsData.map(v => ({ ...v, options: v.options as Record<string, string> | null }));
        setVariants(mapped);
        setSelectedVariant(mapped[0]);
        if (mapped[0].options) setSelectedOptions(mapped[0].options);
      }

      // Fetch related products from same category
      const { data: related } = await supabase
        .from('products')
        .select('id, name, slug, price, compare_at_price, images, short_description')
        .eq('store_id', store.id)
        .eq('is_active', true)
        .neq('id', data.id)
        .limit(8);
      
      if (related) {
        const mappedRelated = related.map(p => ({ ...p, images: (p.images as string[]) || [] }));
        setRelatedProducts(mappedRelated.slice(0, 4));
        setAllProducts(mappedRelated);
      }
    }
    setLoading(false);
  }

  const theme = getThemeConfig(themeId);
  const optionTypes = variants.length > 0 ? [...new Set(variants.flatMap(v => Object.keys(v.options || {})))] : [];
  const optionValues: Record<string, string[]> = {};
  optionTypes.forEach(type => { optionValues[type] = [...new Set(variants.map(v => v.options?.[type]).filter(Boolean) as string[])]; });

  useEffect(() => {
    if (optionTypes.length > 0 && Object.keys(selectedOptions).length > 0) {
      const matching = variants.find(v => optionTypes.every(type => v.options?.[type] === selectedOptions[type]));
      if (matching) setSelectedVariant(matching);
    }
  }, [selectedOptions, variants]);

  const handleAddToCart = () => {
    if (!product) return;
    const basePrice = selectedVariant?.price ?? (product.appliedPrice?.discountedPrice ?? product.price);
    const itemName = selectedVariant ? `${product.name} - ${selectedVariant.name}` : product.name;
    for (let i = 0; i < quantity; i++) {
      addToCart({ id: selectedVariant?.id || product.id, name: itemName, price: basePrice, image: selectedVariant?.image_url || product.images[0] || '' });
    }
    setAddedToCart(true);
    toast.success('Added to bag');
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({ title: product?.name, url: window.location.href });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 rounded-full border-2 border-foreground/20 border-t-foreground animate-spin" />
          <p className="text-sm text-muted-foreground animate-pulse">Loading product...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4">
        <Package className="h-16 w-16 text-muted-foreground/20 mb-6" strokeWidth={1} />
        <h1 className="text-2xl font-light text-foreground mb-4">Product Not Found</h1>
        <Button asChild className="h-12 px-8 rounded-full">
          <Link to={`/store/${storeSlug}`}>Back to Store</Link>
        </Button>
      </div>
    );
  }

  const effectivePrice = selectedVariant?.price ?? (product.appliedPrice?.discountedPrice ?? product.price);
  const effectiveComparePrice = selectedVariant?.compare_at_price ?? (product.appliedPrice?.hasDiscount ? product.appliedPrice.originalPrice : product.compare_at_price);
  const effectiveQuantity = selectedVariant?.quantity ?? product.quantity;
  const hasDiscount = selectedVariant ? (selectedVariant.compare_at_price && selectedVariant.compare_at_price > (selectedVariant.price ?? 0)) : (product.appliedPrice?.hasDiscount ?? false);
  const discount = effectiveComparePrice ? Math.round((1 - effectivePrice / effectiveComparePrice) * 100) : 0;
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-background" style={{ fontFamily: 'var(--font-body)' }}>
      {/* Enhanced Header */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-xl border-b border-border/30">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16 md:h-20">
            <div className="flex items-center gap-6">
              <button 
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden h-10 w-10 flex items-center justify-center rounded-full hover:bg-muted transition-colors"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
              <Link 
                to={`/store/${storeSlug}`} 
                className="text-lg md:text-xl font-semibold tracking-tight"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {storeName || 'Store'}
              </Link>
              <nav className="hidden lg:flex items-center gap-1">
                <Link to={`/store/${storeSlug}/products`} className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-lg hover:bg-muted/50">
                  Shop All
                </Link>
              </nav>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full">
                <Search className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full hidden md:flex">
                <User className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full relative" onClick={openDrawer}>
                <ShoppingBag className="h-4 w-4" />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 h-4 w-4 bg-foreground text-background text-[10px] font-medium flex items-center justify-center rounded-full">
                    {cartCount}
                  </span>
                )}
              </Button>
            </div>
          </div>
        </div>

        {mobileMenuOpen && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="lg:hidden border-t border-border/30 bg-background overflow-hidden"
          >
            <div className="container mx-auto px-4 py-6 space-y-4">
              <Link to={`/store/${storeSlug}/products`} className="block text-sm font-medium">Shop All</Link>
            </div>
          </motion.div>
        )}
      </header>

      {/* Breadcrumb */}
      <div className="border-b border-border/30 bg-muted/20">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Link to={`/store/${storeSlug}`} className="hover:text-foreground transition-colors">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <Link to={`/store/${storeSlug}/products`} className="hover:text-foreground transition-colors">Shop</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground line-clamp-1">{product.name}</span>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 lg:py-12">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-16">
          {/* Image Gallery */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4"
          >
            {/* Main Image */}
            <div className="relative rounded-2xl overflow-hidden bg-muted/20">
              {product.images.length > 0 ? (
                <ImageZoom
                  src={product.images[selectedImageIndex]}
                  alt={`${product.name} - View ${selectedImageIndex + 1}`}
                  className="aspect-[4/5]"
                  zoomScale={2.5}
                >
                  {/* Badges */}
                  <div className="absolute top-4 left-4 flex flex-col gap-2">
                    {hasDiscount && discount > 0 && (
                      <Badge variant="destructive" className="text-xs font-semibold px-3 py-1.5">
                        {discount}% OFF
                      </Badge>
                    )}
                    {product.is_featured && (
                      <Badge className="bg-foreground text-background text-xs font-semibold px-3 py-1.5">
                        <Sparkles className="h-3 w-3 mr-1" />
                        New
                      </Badge>
                    )}
                  </div>
                </ImageZoom>
              ) : (
                <div className="aspect-[4/5] flex items-center justify-center">
                  <Package className="h-16 w-16 text-muted-foreground/20" strokeWidth={1} />
                </div>
              )}
            </div>
            
            {/* Thumbnail Grid */}
            {product.images.length > 1 && (
              <div className="grid grid-cols-5 gap-2">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImageIndex(idx)}
                    className={`aspect-square rounded-xl overflow-hidden border-2 transition-all ${
                      selectedImageIndex === idx 
                        ? 'border-foreground ring-2 ring-foreground/20' 
                        : 'border-transparent hover:border-muted-foreground/30'
                    }`}
                  >
                    <img src={img} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          {/* Product Info */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:sticky lg:top-28 lg:self-start space-y-8"
          >
            {/* Header */}
            <div>
              {product.is_featured && (
                <Badge variant="secondary" className="mb-3 text-xs uppercase tracking-wider">
                  <Award className="h-3 w-3 mr-1" />
                  New Arrival
                </Badge>
              )}
              <h1 
                className="text-2xl md:text-3xl lg:text-4xl font-light tracking-tight leading-tight" 
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {product.name}
              </h1>
              
              {/* Rating placeholder */}
              <div className="flex items-center gap-3 mt-3">
                <div className="flex items-center gap-1">
                  {[1,2,3,4,5].map(i => (
                    <Star key={i} className={`h-4 w-4 ${i <= 4 ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30'}`} />
                  ))}
                </div>
                <span className="text-sm text-muted-foreground">(24 reviews)</span>
              </div>
              
              {/* Price */}
              <div className="flex items-baseline gap-3 mt-4">
                <span className="text-2xl md:text-3xl font-semibold">${effectivePrice.toFixed(2)}</span>
                {effectiveComparePrice && (
                  <>
                    <span className="text-lg text-muted-foreground line-through">${effectiveComparePrice.toFixed(2)}</span>
                    <Badge variant="destructive" className="text-xs font-semibold">
                      Save {discount}%
                    </Badge>
                  </>
                )}
              </div>

              {product.short_description && (
                <p className="text-muted-foreground mt-4 leading-relaxed max-w-lg">
                  {product.short_description}
                </p>
              )}
            </div>

            {/* Variant Selection */}
            {optionTypes.length > 0 && (
              <div className="space-y-6">
                {optionTypes.map(type => (
                  <div key={type} className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium uppercase tracking-wider flex items-center gap-2">
                        {type}
                        {selectedOptions[type] && (
                          <span className="font-normal text-muted-foreground">— {selectedOptions[type]}</span>
                        )}
                      </label>
                      {type.toLowerCase() === 'size' && <SizeGuideModal />}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {optionValues[type].map(value => (
                        <button 
                          key={value} 
                          onClick={() => setSelectedOptions({ ...selectedOptions, [type]: value })}
                          className={`h-11 px-5 text-sm font-medium rounded-xl transition-all ${
                            selectedOptions[type] === value 
                              ? 'bg-foreground text-background' 
                              : 'border border-border hover:border-foreground'
                          }`}
                        >
                          {value}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Quantity & Add to Cart */}
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <label className="text-sm font-medium uppercase tracking-wider">Qty</label>
                <div className="flex items-center border border-border rounded-xl overflow-hidden">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="h-11 w-11 flex items-center justify-center hover:bg-muted transition-colors"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-12 text-center font-medium">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="h-11 w-11 flex items-center justify-center hover:bg-muted transition-colors"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="flex gap-3">
                <Button 
                  onClick={handleAddToCart} 
                  disabled={effectiveQuantity === 0}
                  size="lg"
                  className="flex-1 h-14 rounded-xl text-sm font-semibold uppercase tracking-wider"
                >
                  {addedToCart ? (
                    <><Check className="h-4 w-4 mr-2" />Added to Bag</>
                  ) : effectiveQuantity === 0 ? (
                    'Out of Stock'
                  ) : (
                    <><ShoppingBag className="h-4 w-4 mr-2" />Add to Bag</>
                  )}
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => { 
                    setIsWishlisted(!isWishlisted); 
                    toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist'); 
                  }}
                  className="h-14 w-14 rounded-xl"
                >
                  <Heart className={`h-5 w-5 transition-all ${isWishlisted ? 'fill-red-500 text-red-500' : ''}`} />
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={handleShare}
                  className="h-14 w-14 rounded-xl"
                >
                  <Share2 className="h-5 w-5" />
                </Button>
              </div>

              {effectiveQuantity <= 5 && effectiveQuantity > 0 && (
                <div className="flex items-center gap-2 text-amber-600 text-sm">
                  <Zap className="h-4 w-4" />
                  <span className="font-medium">Only {effectiveQuantity} left in stock - order soon!</span>
                </div>
              )}

              {storeWhatsApp && (
                <WhatsAppProductInquiry 
                  productName={product.name}
                  phoneNumber={storeWhatsApp}
                  productUrl={window.location.href}
                />
              )}
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-4 py-6 border-y border-border/30">
              <div className="flex flex-col items-center text-center gap-2">
                <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                  <Truck className="h-4 w-4" />
                </div>
                <span className="text-xs font-medium uppercase tracking-wider">Free Shipping</span>
              </div>
              <div className="flex flex-col items-center text-center gap-2">
                <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                  <RotateCcw className="h-4 w-4" />
                </div>
                <span className="text-xs font-medium uppercase tracking-wider">30-Day Returns</span>
              </div>
              <div className="flex flex-col items-center text-center gap-2">
                <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                  <Shield className="h-4 w-4" />
                </div>
                <span className="text-xs font-medium uppercase tracking-wider">Secure Payment</span>
              </div>
            </div>

            {/* Info Sections */}
            <div>
              {product.description && (
                <InfoSection number="01" title="Description" defaultOpen icon={Package}>
                  <div className="prose prose-sm max-w-none">
                    {product.description}
                  </div>
                </InfoSection>
              )}
              
              {product.info_sections && product.info_sections.length > 0 ? (
                product.info_sections.map((section, idx) => (
                  <InfoSection 
                    key={idx} 
                    number={String(idx + 2).padStart(2, '0')} 
                    title={section.label}
                  >
                    <div className="prose prose-sm max-w-none whitespace-pre-wrap">
                      {section.content}
                    </div>
                  </InfoSection>
                ))
              ) : (
                <>
                  <InfoSection number="02" title="Details" icon={Star}>
                    <ul className="space-y-2">
                      <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary" />Premium quality materials</li>
                      <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary" />Carefully crafted design</li>
                      <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary" />Designed for everyday use</li>
                      {selectedVariant?.sku && (
                        <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary" />SKU: {selectedVariant.sku}</li>
                      )}
                    </ul>
                  </InfoSection>

                  <InfoSection number="03" title="Shipping & Returns" icon={Truck}>
                    <div className="space-y-4">
                      <div>
                        <p className="font-medium text-foreground mb-1">Shipping</p>
                        <p>Free standard shipping on orders over $100. Express shipping available at checkout.</p>
                      </div>
                      <div>
                        <p className="font-medium text-foreground mb-1">Returns</p>
                        <p>Easy 30-day returns. Items must be unused with original packaging.</p>
                      </div>
                    </div>
                  </InfoSection>
                </>
              )}
            </div>
          </motion.div>
        </div>

        {/* AI-Powered Recommendations */}
        <AIRecommendations
          products={aiRecommendations}
          storeSlug={storeSlug || ''}
          theme={theme}
          loading={aiLoading}
          onAddToCart={(p) => {
            addToCart({ id: p.id, name: p.name, price: p.price, image: p.image });
            toast.success('Added to bag');
          }}
        />

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-20 lg:mt-32 border-t border-border/30 pt-16">
            <div className="flex items-center justify-between mb-10">
              <div>
                <span className="text-xs text-muted-foreground uppercase tracking-widest mb-2 block">Complete the Look</span>
                <h2 
                  className="text-2xl md:text-3xl font-light tracking-tight" 
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  You May Also Like
                </h2>
              </div>
              <Link 
                to={`/store/${storeSlug}/products`}
                className="hidden md:flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                View All
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
              {relatedProducts.map((p, idx) => (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <Link to={`/store/${storeSlug}/product/${p.slug}`} className="group block">
                    <div className="aspect-[3/4] bg-muted/20 overflow-hidden rounded-2xl mb-4">
                      {p.images[0] ? (
                        <img src={p.images[0]} alt={p.name} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center">
                          <Package className="h-8 w-8 text-muted-foreground/20" />
                        </div>
                      )}
                    </div>
                    <h3 className="text-sm font-medium group-hover:text-muted-foreground transition-colors line-clamp-2 mb-1">
                      {p.name}
                    </h3>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold">${p.price.toFixed(2)}</span>
                      {p.compare_at_price && (
                        <span className="text-sm text-muted-foreground line-through">${p.compare_at_price.toFixed(2)}</span>
                      )}
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </section>
        )}

        {/* Recently Viewed */}
        <RecentlyViewedProducts storeSlug={storeSlug!} currentProductId={product.id} />
      </div>

      {/* Footer */}
      <footer className="border-t border-border/30 mt-20">
        <div className="container mx-auto px-4 py-12">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <Link to={`/store/${storeSlug}`} className="text-lg font-semibold" style={{ fontFamily: 'var(--font-display)' }}>
              {storeName || 'Store'}
            </Link>
            <div className="flex items-center gap-6">
              <Link to={`/store/${storeSlug}/products`} className="text-sm text-muted-foreground hover:text-foreground">Shop</Link>
              <Link to={`/store/${storeSlug}/about`} className="text-sm text-muted-foreground hover:text-foreground">About</Link>
              <Link to={`/store/${storeSlug}/contact`} className="text-sm text-muted-foreground hover:text-foreground">Contact</Link>
            </div>
            <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} {storeName}</p>
          </div>
        </div>
      </footer>

      {/* Sticky Add to Cart */}
      <StickyAddToCart
        productName={product.name}
        price={effectivePrice}
        comparePrice={effectiveComparePrice}
        quantity={quantity}
        onQuantityChange={setQuantity}
        onAddToCart={handleAddToCart}
        isOutOfStock={effectiveQuantity === 0}
        addedToCart={addedToCart}
        productImage={product.images[0]}
        selectedVariant={selectedVariant?.name}
      />

      {/* Cart Drawer */}
      <CartDrawer
        open={isDrawerOpen}
        onOpenChange={closeDrawer}
        items={cartItems}
        onUpdateQuantity={updateQuantity}
        onRemoveItem={removeFromCart}
        storeSlug={storeSlug}
      />
    </div>
  );
}
