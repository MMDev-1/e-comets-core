import { useState, useEffect } from 'react';
import { useParams, Link, useSearchParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { ThemeId, applyThemeToDocument, getThemeConfig } from '@/lib/themes';
import { fetchPriceRules, applyPriceRule, AppliedPrice } from '@/lib/priceRules';
import { extractProductAttributes, FilterAttribute, filterByAttributes } from '@/lib/productFilters';
import { useCart } from '@/hooks/useCart';
import { WishlistProvider, useWishlist } from '@/hooks/useWishlist';
import { 
  SlidersHorizontal, Search, Grid3X3, LayoutGrid, X, Package, Heart, 
  ShoppingBag, Eye, ArrowUpDown, LayoutList
} from 'lucide-react';
import { ProductQuickViewModal } from '@/components/storefront/ProductQuickViewModal';
import { StorefrontShell } from '@/components/storefront/StorefrontShell';
import { ProductFilterSidebar } from '@/components/storefront/ProductFilterSidebar';
import { MobileFilterSheet } from '@/components/storefront/MobileFilterSheet';
import { motion } from 'framer-motion';

interface ProductLabel {
  id: string;
  name: string;
  color: string;
  background_color: string;
  label_type: 'color' | 'image';
  image_url: string | null;
}

interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  compare_at_price: number | null;
  images: string[];
  category_id: string | null;
  is_featured: boolean;
  short_description?: string | null;
  tags?: string[] | null;
  appliedPrice?: AppliedPrice;
  labels?: ProductLabel[];
}

interface Category {
  id: string;
  name: string;
  slug: string;
  parent_id: string | null;
  image_url?: string | null;
  icon?: string | null;
  wallpaper_url?: string | null;
  description?: string | null;
}

interface Store {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  logo_url: string | null;
  banner_url?: string | null;
  theme: string;
  settings?: any;
}

export default function ProductListing() {
  const { storeSlug, categorySlug } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { addToCart, cartItems } = useCart();
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [store, setStore] = useState<Store | null>(null);
  const [currentCategory, setCurrentCategory] = useState<Category | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000]);
  const [maxPrice, setMaxPrice] = useState(1000);
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'newest');
  const [gridCols, setGridCols] = useState<2 | 3 | 4>(3);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  
  // Attribute filters
  const [attributes, setAttributes] = useState<FilterAttribute[]>([]);
  const [selectedAttributes, setSelectedAttributes] = useState<Record<string, string[]>>({});

  useEffect(() => {
    fetchData();
    return () => { document.documentElement.removeAttribute('style'); };
  }, [storeSlug, categorySlug]);

  async function fetchData() {
    const { data: storeData } = await supabase
      .from('stores')
      .select('id, name, slug, description, logo_url, banner_url, theme, settings')
      .eq('slug', storeSlug)
      .eq('is_active', true)
      .maybeSingle();

    if (!storeData) { setLoading(false); return; }

    setStore(storeData as Store);
    applyThemeToDocument(storeData.theme as ThemeId, false);

    // Fetch categories with new fields
    const { data: cats } = await supabase
      .from('categories')
      .select('id, name, slug, parent_id, image_url, icon, wallpaper_url, description')
      .eq('store_id', storeData.id)
      .eq('is_active', true)
      .order('sort_order');

    if (cats) {
      setCategories(cats);
      if (categorySlug) {
        const cat = cats.find(c => c.slug === categorySlug);
        if (cat) {
          setCurrentCategory(cat);
          setSelectedCategories([cat.id]);
        }
      }
    }

    // Fetch products with tags
    let query = supabase
      .from('products')
      .select('id, name, slug, price, compare_at_price, images, category_id, is_featured, short_description, tags')
      .eq('store_id', storeData.id)
      .eq('is_active', true);

    if (categorySlug && cats) {
      const cat = cats.find(c => c.slug === categorySlug);
      if (cat) {
        const childCategoryIds = cats.filter(c => c.parent_id === cat.id).map(c => c.id);
        const allCategoryIds = [cat.id, ...childCategoryIds];
        query = query.in('category_id', allCategoryIds);
      }
    }

    const { data: prods } = await query;

    if (prods) {
      const priceRules = await fetchPriceRules(storeData.id);
      
      // Fetch product labels
      const { data: labelsData } = await supabase
        .from('product_labels')
        .select('id, name, color, background_color, label_type, image_url')
        .eq('store_id', storeData.id)
        .eq('is_active', true);
      
      const { data: labelAssignments } = await supabase
        .from('product_label_assignments')
        .select('product_id, label_id');
      
      const labelMap = new Map<string, ProductLabel[]>();
      if (labelsData && labelAssignments) {
        labelAssignments.forEach(assignment => {
          const label = labelsData.find(l => l.id === assignment.label_id);
          if (label) {
            const existing = labelMap.get(assignment.product_id) || [];
            labelMap.set(assignment.product_id, [...existing, label as ProductLabel]);
          }
        });
      }
      
      const mapped = prods.map(p => {
        const appliedPrice = applyPriceRule(
          { id: p.id, price: p.price, compare_at_price: p.compare_at_price, category_id: p.category_id },
          priceRules
        );
        return { 
          ...p, 
          images: (p.images as string[]) || [], 
          appliedPrice,
          labels: labelMap.get(p.id) || []
        };
      });
      setProducts(mapped);

      // Extract attributes from products
      const extractedAttrs = extractProductAttributes(mapped);
      setAttributes(extractedAttrs);

      const prices = mapped.map(p => p.appliedPrice?.discountedPrice ?? p.price);
      const max = Math.max(...prices, 100);
      setMaxPrice(Math.ceil(max / 100) * 100);
      setPriceRange([0, Math.ceil(max / 100) * 100]);
    }

    setLoading(false);
  }

  const theme = store ? getThemeConfig(store.theme as ThemeId) : getThemeConfig('fashion');

  // Handle attribute filter changes
  const handleAttributeChange = (attrName: string, value: string) => {
    setSelectedAttributes(prev => {
      const current = prev[attrName] || [];
      const updated = current.includes(value)
        ? current.filter(v => v !== value)
        : [...current, value];
      
      if (updated.length === 0) {
        const { [attrName]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [attrName]: updated };
    });
  };

  // Filter and sort products
  const filteredProducts = products
    .filter(p => {
      if (searchQuery && !p.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      if (selectedCategories.length > 0 && p.category_id && !selectedCategories.includes(p.category_id)) return false;
      const displayPrice = p.appliedPrice?.discountedPrice ?? p.price;
      if (displayPrice < priceRange[0] || displayPrice > priceRange[1]) return false;
      
      // Apply attribute filters
      for (const [attrName, selectedValues] of Object.entries(selectedAttributes)) {
        if (selectedValues.length === 0) continue;
        const productTags = p.tags || [];
        const hasMatch = selectedValues.some(val => 
          productTags.some(tag => tag.toLowerCase().includes(val.toLowerCase()))
        );
        if (!hasMatch) return false;
      }
      
      return true;
    })
    .sort((a, b) => {
      const priceA = a.appliedPrice?.discountedPrice ?? a.price;
      const priceB = b.appliedPrice?.discountedPrice ?? b.price;
      switch (sortBy) {
        case 'price-low': return priceA - priceB;
        case 'price-high': return priceB - priceA;
        case 'name-az': return a.name.localeCompare(b.name);
        case 'name-za': return b.name.localeCompare(a.name);
        default: return 0;
      }
    });

  const handleCategoryToggle = (catId: string) => {
    setSelectedCategories(prev =>
      prev.includes(catId) ? prev.filter(id => id !== catId) : [...prev, catId]
    );
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategories(categorySlug && currentCategory ? [currentCategory.id] : []);
    setPriceRange([0, maxPrice]);
    setSortBy('newest');
    setSelectedAttributes({});
  };

  const selectedAttributeCount = Object.values(selectedAttributes).reduce((sum, arr) => sum + arr.length, 0);
  const activeFiltersCount = 
    (searchQuery ? 1 : 0) + 
    (selectedCategories.length > (categorySlug ? 1 : 0) ? 1 : 0) + 
    (priceRange[0] > 0 || priceRange[1] < maxPrice ? 1 : 0) +
    selectedAttributeCount;

  // Convert attributes for sidebar format
  const sidebarAttributes = attributes.map(attr => ({
    name: attr.name,
    values: attr.values.map(v => v.value)
  }));

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 rounded-full border-2 border-foreground/20 border-t-foreground animate-spin" />
          <p className="text-sm text-muted-foreground animate-pulse">Loading products...</p>
        </div>
      </div>
    );
  }

  if (!store) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Package className="h-16 w-16 text-muted-foreground/20" />
      </div>
    );
  }

  // Build full category hierarchy path for breadcrumbs
  const buildCategoryBreadcrumbs = () => {
    if (!currentCategory) {
      return [{ label: 'All Products' }];
    }
    
    const breadcrumbItems: { label: string; href?: string }[] = [
      { label: 'Shop', href: `/store/${store.slug}/products` }
    ];
    
    // Build hierarchy path from parent to current
    const buildPath = (cat: Category): Category[] => {
      if (cat.parent_id) {
        const parent = categories.find(c => c.id === cat.parent_id);
        if (parent) {
          return [...buildPath(parent), cat];
        }
      }
      return [cat];
    };
    
    const path = buildPath(currentCategory);
    path.forEach((cat, index) => {
      if (index === path.length - 1) {
        // Last item - no link
        breadcrumbItems.push({ label: cat.name });
      } else {
        // Parent items - with link
        breadcrumbItems.push({ 
          label: cat.name, 
          href: `/store/${store.slug}/category/${cat.slug}` 
        });
      }
    });
    
    return breadcrumbItems;
  };

  const breadcrumbs = buildCategoryBreadcrumbs();

  return (
    <WishlistProvider storeId={store.id}>
      <StorefrontShell
        store={store}
        categories={categories}
        breadcrumbs={breadcrumbs}
        showBreadcrumbs={true}
      >
        {/* Hero Section with Category Wallpaper */}
        <div 
          className="relative overflow-hidden"
          style={{
            backgroundImage: currentCategory?.wallpaper_url 
              ? `url(${currentCategory.wallpaper_url})` 
              : undefined,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          {/* Overlay for wallpaper */}
          {currentCategory?.wallpaper_url && (
            <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/80 to-background" />
          )}
          {!currentCategory?.wallpaper_url && (
            <>
              <div className="absolute inset-0 bg-gradient-to-br from-muted/50 via-background to-muted/30" />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,hsl(var(--primary)/0.08),transparent_50%)]" />
            </>
          )}
          <div className="container mx-auto px-4 py-12 md:py-16 relative">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center max-w-3xl mx-auto"
            >
              {currentCategory?.icon && (
                <span className="text-4xl md:text-5xl mb-4 block">{currentCategory.icon}</span>
              )}
              <h1 
                className={`text-3xl md:text-4xl lg:text-5xl font-light tracking-tight mb-3 ${
                  currentCategory?.wallpaper_url ? 'text-foreground' : 'text-foreground'
                }`}
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {currentCategory?.name || 'All Products'}
              </h1>
              {currentCategory?.description ? (
                <div 
                  className={`max-w-2xl mx-auto text-sm md:text-base prose prose-sm ${
                    currentCategory?.wallpaper_url ? 'prose-invert' : ''
                  } [&_p]:text-muted-foreground [&_a]:text-primary`}
                  dangerouslySetInnerHTML={{ __html: currentCategory.description }}
                />
              ) : (
                <p className="max-w-xl mx-auto text-sm md:text-base text-muted-foreground">
                  {currentCategory 
                    ? `Discover our curated ${currentCategory.name.toLowerCase()} collection`
                    : 'Explore our complete range of premium products'
                  }
                </p>
              )}
              <div className={`mt-4 text-sm ${
                currentCategory?.wallpaper_url ? 'text-muted-foreground' : 'text-muted-foreground'
              }`}>
                {filteredProducts.length} Products
              </div>
            </motion.div>
          </div>
        </div>

        {/* Toolbar & Content */}
        <div className="container mx-auto px-4 py-8">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8 p-4 bg-muted/30 rounded-xl">
            <div className="flex items-center gap-3">
              {/* Mobile Filter Button - Opens Bottom Sheet */}
              <Button 
                variant="outline" 
                className="lg:hidden gap-2" 
                size="sm"
                onClick={() => setMobileFilterOpen(true)}
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filters
                {activeFiltersCount > 0 && (
                  <Badge className="h-5 w-5 p-0 flex items-center justify-center rounded-full">
                    {activeFiltersCount}
                  </Badge>
                )}
              </Button>

              {/* Search Input */}
              <div className="relative hidden sm:block">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-48 md:w-64 h-9 bg-background border-border/50"
                />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Sort */}
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-44 h-9 bg-background border-border/50">
                  <ArrowUpDown className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest First</SelectItem>
                  <SelectItem value="price-low">Price: Low to High</SelectItem>
                  <SelectItem value="price-high">Price: High to Low</SelectItem>
                  <SelectItem value="name-az">Name: A to Z</SelectItem>
                  <SelectItem value="name-za">Name: Z to A</SelectItem>
                </SelectContent>
              </Select>

              {/* Grid Toggle */}
              <div className="hidden md:flex items-center gap-1 bg-background border border-border/50 rounded-lg p-1">
                <button
                  onClick={() => setGridCols(2)}
                  className={`p-2 rounded transition-colors ${gridCols === 2 ? 'bg-foreground text-background' : 'hover:bg-muted'}`}
                >
                  <LayoutList className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setGridCols(3)}
                  className={`p-2 rounded transition-colors ${gridCols === 3 ? 'bg-foreground text-background' : 'hover:bg-muted'}`}
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setGridCols(4)}
                  className={`p-2 rounded transition-colors ${gridCols === 4 ? 'bg-foreground text-background' : 'hover:bg-muted'}`}
                >
                  <Grid3X3 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="flex lg:gap-12">
            {/* Desktop Sidebar */}
            <aside className="hidden lg:block w-64 flex-shrink-0">
              <ProductFilterSidebar
                categories={categories}
                selectedCategories={selectedCategories}
                onCategoryChange={handleCategoryToggle}
                priceRange={priceRange}
                maxPrice={maxPrice}
                onPriceChange={setPriceRange}
                attributes={sidebarAttributes}
                selectedAttributes={selectedAttributes}
                onAttributeChange={handleAttributeChange}
                activeFiltersCount={activeFiltersCount}
                onClearFilters={clearFilters}
              />
            </aside>

            {/* Product Grid */}
            <div className="flex-1">
              {filteredProducts.length === 0 ? (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-20 bg-muted/20 rounded-xl"
                >
                  <Package className="h-16 w-16 mx-auto text-muted-foreground/30 mb-6" />
                  <h2 className="text-xl font-medium text-foreground mb-2">No products found</h2>
                  <p className="text-muted-foreground text-sm mb-6">Try adjusting your filters or search query</p>
                  <Button variant="outline" onClick={clearFilters}>
                    <X className="h-4 w-4 mr-2" />
                    Clear All Filters
                  </Button>
                </motion.div>
              ) : (
                <motion.div 
                  layout
                  className={`grid gap-4 md:gap-6 ${
                    gridCols === 2 ? 'grid-cols-2' : 
                    gridCols === 3 ? 'grid-cols-2 md:grid-cols-3' : 
                    'grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
                  }`}
                >
                  {filteredProducts.map((product, index) => (
                    <ProductCard 
                      key={product.id} 
                      product={product} 
                      storeSlug={store.slug}
                      storeId={store.id}
                      index={index}
                      onAddToCart={() => {
                        addToCart({
                          id: product.id,
                          name: product.name,
                          price: product.appliedPrice?.discountedPrice ?? product.price,
                          image: product.images[0] || ''
                        });
                      }}
                      onQuickView={() => setQuickViewProduct(product)}
                    />
                  ))}
                </motion.div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Filter Bottom Sheet */}
        <MobileFilterSheet
          open={mobileFilterOpen}
          onOpenChange={setMobileFilterOpen}
          categories={categories}
          selectedCategories={selectedCategories}
          onCategoryChange={handleCategoryToggle}
          priceRange={priceRange}
          maxPrice={maxPrice}
          onPriceChange={setPriceRange}
          attributes={attributes}
          selectedAttributes={selectedAttributes}
          onAttributeChange={handleAttributeChange}
          activeFiltersCount={activeFiltersCount}
          onClearFilters={clearFilters}
          onApply={() => {}}
          resultCount={filteredProducts.length}
        />

        {/* Modals */}
        <ProductQuickViewModal
          product={quickViewProduct}
          storeSlug={store.slug}
          open={!!quickViewProduct}
          onOpenChange={(open) => !open && setQuickViewProduct(null)}
          onAddToCart={(prod) => addToCart(prod)}
        />
      </StorefrontShell>
    </WishlistProvider>
  );
}

// Product Card Component
interface ProductCardProps {
  product: Product;
  storeSlug: string;
  storeId: string;
  index: number;
  onAddToCart: () => void;
  onQuickView: () => void;
}

function ProductCard({ product, storeSlug, storeId, index, onAddToCart, onQuickView }: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const { isInWishlist, toggleWishlist, loading: wishlistLoading } = useWishlist();
  const isWishlisted = isInWishlist(product.id);
  
  const displayPrice = product.appliedPrice?.discountedPrice ?? product.price;
  const originalPrice = product.appliedPrice?.originalPrice ?? product.compare_at_price;
  const hasDiscount = product.appliedPrice?.hasDiscount ?? (product.compare_at_price && product.compare_at_price > product.price);
  const discount = originalPrice ? Math.round((1 - displayPrice / originalPrice) * 100) : 0;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link to={`/store/${storeSlug}/product/${product.slug}`}>
        <div className="aspect-[3/4] bg-muted/30 overflow-hidden relative rounded-xl mb-4">
          {product.images[0] ? (
            <>
              <img
                src={product.images[0]}
                alt={product.name}
                className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ${
                  isHovered && product.images[1] ? 'opacity-0 scale-105' : 'opacity-100 scale-100'
                }`}
              />
              {product.images[1] && (
                <img
                  src={product.images[1]}
                  alt={`${product.name} alternate`}
                  className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ${
                    isHovered ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
                  }`}
                />
              )}
            </>
          ) : (
            <div className="h-full w-full flex items-center justify-center">
              <Package className="h-12 w-12 text-muted-foreground/20" />
            </div>
          )}

          {/* Labels */}
          <div className="absolute top-3 left-3 flex flex-col gap-2">
            {hasDiscount && discount > 0 && (
              <Badge variant="destructive" className="text-xs font-medium px-2 py-1">
                -{discount}%
              </Badge>
            )}
            {product.is_featured && (
              <Badge className="text-xs font-medium px-2 py-1 bg-foreground text-background">
                New
              </Badge>
            )}
          </div>

          {/* Quick Actions */}
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: isHovered ? 1 : 0, y: isHovered ? 0 : 10 }}
            className="absolute bottom-3 left-3 right-3 flex gap-2"
          >
            <button
              onClick={(e) => { e.preventDefault(); onAddToCart(); }}
              className="flex-1 h-10 bg-background/95 backdrop-blur-sm text-foreground text-xs font-medium uppercase tracking-wider flex items-center justify-center gap-2 rounded-lg hover:bg-foreground hover:text-background transition-all shadow-lg"
            >
              <ShoppingBag className="h-4 w-4" />
              Add
            </button>
            <button
              onClick={(e) => { e.preventDefault(); onQuickView(); }}
              className="h-10 w-10 bg-background/95 backdrop-blur-sm text-foreground flex items-center justify-center rounded-lg hover:bg-foreground hover:text-background transition-all shadow-lg"
              title="Quick View"
            >
              <Eye className="h-4 w-4" />
            </button>
            <button
              onClick={(e) => { 
                e.preventDefault(); 
                toggleWishlist(product.id, storeId);
              }}
              disabled={wishlistLoading}
              className="h-10 w-10 bg-background/95 backdrop-blur-sm text-foreground flex items-center justify-center rounded-lg hover:bg-foreground hover:text-background transition-all shadow-lg disabled:opacity-50"
            >
              <Heart className={`h-4 w-4 transition-all ${isWishlisted ? 'fill-red-500 text-red-500' : ''}`} />
            </button>
          </motion.div>
        </div>
      </Link>

      <div className="space-y-2 px-1">
        <Link to={`/store/${storeSlug}/product/${product.slug}`}>
          <h3 className="text-sm font-medium text-foreground hover:text-muted-foreground transition-colors line-clamp-2">
            {product.name}
          </h3>
        </Link>
        {product.short_description && (
          <p className="text-xs text-muted-foreground line-clamp-1">{product.short_description}</p>
        )}
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-foreground">${displayPrice.toFixed(2)}</span>
          {hasDiscount && originalPrice && (
            <span className="text-sm text-muted-foreground line-through">
              ${originalPrice.toFixed(2)}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
