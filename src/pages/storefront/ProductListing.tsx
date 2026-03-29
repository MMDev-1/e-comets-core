// Advanced Product Listing - Theme-aware with Filters, Sorting, Grid/List Toggle
// Renovated with unified theme components
import { useState, useEffect, useMemo } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { isLaravelAuthEnabled } from '@/lib/laravelApi';
import { storefrontGetStore, storefrontGetProducts, storefrontGetCategories } from '@/lib/laravelStorefront';
import { ThemeProvider, applyTheme, getThemeOrDefault, ThemeId } from '@/themes';
import { Product, Category } from '@/themes/types';
import { ThemeAwareHeader } from '@/components/storefront/headers/ThemeAwareHeader';
import { ThemedFooter } from '@/components/storefront/common/ThemedFooter';
import { CartDrawer } from '@/components/storefront/common/CartDrawer';
import { WishlistDrawer } from '@/components/storefront/common/WishlistDrawer';
import { ThemeProductCard, ProductCardData } from '@/components/storefront/cards';
import { getDemoContent } from '@/lib/demoContent';
import { CartProvider, useCart } from '@/hooks/useCart';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { 
  Loader2, SlidersHorizontal, Grid3X3, LayoutGrid, List, X, 
  Search, Heart, ShoppingBag, ChevronDown, Star
} from 'lucide-react';

// Helper to convert Product to ProductCardData
function toProductData(product: Product): ProductCardData {
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    price: product.price,
    compareAtPrice: product.compareAtPrice,
    images: product.images || [],
    tags: product.tags || [],
    category: product.category,
  };
}

function ProductListingContent() {
  const { storeSlug, categorySlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [store, setStore] = useState<any>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [currentCategory, setCurrentCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const { cartItems, addToCart } = useCart();

  // Filter state
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'newest');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000]);
  const [maxPrice, setMaxPrice] = useState(1000);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [gridCols, setGridCols] = useState<2 | 3 | 4>(4);

  const themeId = ((store?.settings as Record<string, unknown>)?.themeId as ThemeId) || 'fashion';
  const demoContent = getDemoContent(themeId);

  // Get all unique tags from products
  const allTags = useMemo(() => {
    const tags = new Set<string>();
    products.forEach(p => p.tags?.forEach(t => tags.add(t)));
    return Array.from(tags);
  }, [products]);

  useEffect(() => {
    if (storeSlug) loadData();
  }, [storeSlug, categorySlug]);

  useEffect(() => {
    if (store) {
      applyTheme(getThemeOrDefault(themeId));
    }
  }, [store, themeId]);

  async function loadData() {
    if (isLaravelAuthEnabled()) {
      try {
        const [s, cats, productsRes] = await Promise.all([
          storefrontGetStore(storeSlug!),
          storefrontGetCategories(storeSlug!),
          storefrontGetProducts(storeSlug!, { per_page: 100, category: categorySlug }),
        ]);

        setStore({ id: s.id, name: s.name, slug: s.slug, logo_url: s.logo_url, settings: s.settings ?? {} });

        const mappedCats = cats.map(c => ({
          id: c.id, name: c.name, slug: c.slug,
          image: c.image_url ?? undefined, description: c.description ?? undefined,
        }));
        setCategories(mappedCats);
        if (categorySlug) {
          const cat = mappedCats.find(c => c.slug === categorySlug);
          if (cat) setCurrentCategory({ id: cat.id, name: cat.name, slug: cat.slug });
        }

        const mappedProducts = productsRes.data.map(p => ({
          id: p.id, name: p.name, slug: p.slug, price: p.price,
          compareAtPrice: p.compare_at_price ?? undefined,
          images: Array.isArray(p.images) ? p.images : [],
          tags: p.tags ?? [], category: p.category_id ?? undefined,
          shortDescription: p.short_description ?? undefined,
        }));

        if (mappedProducts.length > 0) {
          setProducts(mappedProducts);
          const prices = mappedProducts.map(p => p.price);
          const max = Math.ceil(Math.max(...prices) / 50) * 50 + 50;
          setMaxPrice(max);
          setPriceRange([0, max]);
        } else {
          setProducts([]);
        }
      } catch {
        // store not found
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
      .select('id, name, slug, image_url, description')
      .eq('store_id', storeData.id)
      .eq('is_active', true)
      .order('sort_order');

    if (categoriesData) {
      setCategories(categoriesData.map(c => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        image: c.image_url || undefined,
        description: c.description || undefined,
      })));

      if (categorySlug) {
        const cat = categoriesData.find(c => c.slug === categorySlug);
        if (cat) setCurrentCategory({ id: cat.id, name: cat.name, slug: cat.slug });
      }
    }

    // Load products
    let query = supabase
      .from('products')
      .select('id, name, slug, price, compare_at_price, images, description, short_description, tags, category_id')
      .eq('store_id', storeData.id)
      .eq('is_active', true);

    if (categorySlug && categoriesData) {
      const cat = categoriesData.find(c => c.slug === categorySlug);
      if (cat) query = query.eq('category_id', cat.id);
    }

    const { data: productsData } = await query.limit(100);

    if (productsData && productsData.length > 0) {
      const mappedProducts = productsData.map(p => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        price: p.price,
        compareAtPrice: p.compare_at_price || undefined,
        images: Array.isArray(p.images) ? p.images as string[] : [],
        tags: p.tags || [],
        category: p.category_id || undefined,
        shortDescription: p.short_description || undefined,
      }));
      setProducts(mappedProducts);

      // Set price range based on products
      const prices = productsData.map(p => p.price);
      const max = Math.ceil(Math.max(...prices) / 50) * 50 + 50;
      setMaxPrice(max);
      setPriceRange([0, max]);
    } else {
      // Check if store has ANY products at all (not just in this category)
      const { count } = await supabase
        .from('products')
        .select('id', { count: 'exact', head: true })
        .eq('store_id', storeData.id)
        .eq('is_active', true);

      if (count && count > 0) {
        // Store has products, but not in this category - show empty state, no demos
        setProducts([]);
      } else {
        // Store has zero products - show demo content for preview purposes only
        setProducts(demoContent.products.map(p => ({
          id: p.id,
          name: p.name,
          slug: p.slug,
          price: p.price,
          compareAtPrice: p.compareAtPrice,
          images: p.images,
          tags: p.tags,
        })));
      }
    }

    setLoading(false);
  }

  // Apply filters and sorting
  const filteredProducts = useMemo(() => {
    let result = [...products];

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(p => 
        p.name.toLowerCase().includes(query) ||
        p.tags?.some(t => t.toLowerCase().includes(query))
      );
    }

    // Price filter
    result = result.filter(p => p.price >= priceRange[0] && p.price <= priceRange[1]);

    // Category filter
    if (selectedCategories.length > 0) {
      result = result.filter(p => p.category && selectedCategories.includes(p.category));
    }

    // Tags filter
    if (selectedTags.length > 0) {
      result = result.filter(p => p.tags?.some(t => selectedTags.includes(t)));
    }

    // Sort
    switch (sortBy) {
      case 'price-low':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'name-az':
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'name-za':
        result.sort((a, b) => b.name.localeCompare(a.name));
        break;
      default:
        break;
    }

    return result;
  }, [products, priceRange, selectedCategories, selectedTags, sortBy, searchQuery]);

  const clearAllFilters = () => {
    setSelectedCategories([]);
    setSelectedTags([]);
    setPriceRange([0, maxPrice]);
    setSearchQuery('');
  };

  const hasActiveFilters = selectedCategories.length > 0 || selectedTags.length > 0 || priceRange[0] > 0 || priceRange[1] < maxPrice || searchQuery;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!store) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p>Store not found</p>
      </div>
    );
  }

  const gridColsClass = {
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
  };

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

        {/* Category Banner */}
        {currentCategory && (
          <div className="relative h-48 md:h-64 bg-muted overflow-hidden">
            <div className="absolute inset-0 flex items-center justify-center">
              <h1 
                className="text-4xl md:text-5xl font-bold"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {currentCategory.name}
              </h1>
            </div>
          </div>
        )}

        <main className="container mx-auto px-4 py-8">
          {/* Breadcrumb */}
          <nav className="text-sm text-muted-foreground mb-6">
            <Link to={`/store/${storeSlug}`} className="hover:text-foreground">Home</Link>
            <span className="mx-2">/</span>
            {currentCategory ? (
              <>
                <Link to={`/store/${storeSlug}/products`} className="hover:text-foreground">Products</Link>
                <span className="mx-2">/</span>
                <span className="text-foreground">{currentCategory.name}</span>
              </>
            ) : (
              <span className="text-foreground">All Products</span>
            )}
          </nav>

          {/* Page Title (if no category) */}
          {!currentCategory && (
            <h1 
              className="text-3xl md:text-4xl font-bold mb-8"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              All Products
            </h1>
          )}

          {/* Search Bar */}
          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-12"
            />
            {searchQuery && (
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-2 top-1/2 -translate-y-1/2"
                onClick={() => setSearchQuery('')}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>

          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b">
            <div className="flex items-center gap-4">
              {/* Mobile Filter Button */}
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" size="sm" className="lg:hidden">
                    <SlidersHorizontal className="h-4 w-4 mr-2" />
                    Filters
                    {hasActiveFilters && <Badge className="ml-2">{selectedCategories.length + selectedTags.length}</Badge>}
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-80 p-0">
                  <SheetHeader className="p-4 border-b">
                    <SheetTitle>Filters</SheetTitle>
                  </SheetHeader>
                  <div className="p-4">
                    <FilterPanel
                      categories={categories.length > 0 ? categories : demoContent.categories}
                      selectedCategories={selectedCategories}
                      setSelectedCategories={setSelectedCategories}
                      tags={allTags}
                      selectedTags={selectedTags}
                      setSelectedTags={setSelectedTags}
                      priceRange={priceRange}
                      setPriceRange={setPriceRange}
                      maxPrice={maxPrice}
                      onClear={clearAllFilters}
                    />
                  </div>
                </SheetContent>
              </Sheet>

              <span className="text-sm text-muted-foreground">
                {filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'}
              </span>

              {hasActiveFilters && (
                <Button variant="ghost" size="sm" onClick={clearAllFilters}>
                  Clear All
                </Button>
              )}
            </div>

            <div className="flex items-center gap-4">
              {/* View Toggle */}
              <div className="hidden md:flex items-center gap-1 bg-muted rounded-lg p-1">
                <Button
                  variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                  size="sm"
                  className="h-8"
                  onClick={() => setViewMode('grid')}
                >
                  <LayoutGrid className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'secondary' : 'ghost'}
                  size="sm"
                  className="h-8"
                  onClick={() => setViewMode('list')}
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>

              {/* Grid Columns (Grid view only) */}
              {viewMode === 'grid' && (
                <div className="hidden lg:flex items-center gap-1">
                  <Button
                    variant={gridCols === 3 ? 'secondary' : 'ghost'}
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => setGridCols(3)}
                  >
                    <Grid3X3 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={gridCols === 4 ? 'secondary' : 'ghost'}
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => setGridCols(4)}
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </Button>
                </div>
              )}

              {/* Sort */}
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-[180px] h-9">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest</SelectItem>
                  <SelectItem value="price-low">Price: Low to High</SelectItem>
                  <SelectItem value="price-high">Price: High to Low</SelectItem>
                  <SelectItem value="name-az">Name: A-Z</SelectItem>
                  <SelectItem value="name-za">Name: Z-A</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex gap-8">
            {/* Desktop Filters */}
            <aside className="hidden lg:block w-64 flex-shrink-0">
              <FilterPanel
                categories={categories.length > 0 ? categories : demoContent.categories}
                selectedCategories={selectedCategories}
                setSelectedCategories={setSelectedCategories}
                tags={allTags.length > 0 ? allTags : ['New', 'Sale', 'Trending', 'Bestseller']}
                selectedTags={selectedTags}
                setSelectedTags={setSelectedTags}
                priceRange={priceRange}
                setPriceRange={setPriceRange}
                maxPrice={maxPrice}
                onClear={clearAllFilters}
              />
            </aside>

            {/* Products */}
            <div className="flex-1">
              {filteredProducts.length === 0 ? (
                <div className="text-center py-16">
                  <p className="text-lg text-muted-foreground mb-4">No products found</p>
                  <Button variant="outline" onClick={clearAllFilters}>
                    Clear Filters
                  </Button>
                </div>
              ) : viewMode === 'grid' ? (
                <div className={cn("grid gap-4 md:gap-6", gridColsClass[gridCols])}>
                  {filteredProducts.map((product) => (
                    <ThemeProductCard 
                      key={product.id} 
                      product={toProductData(product)}
                      storeSlug={storeSlug!}
                      themeId={themeId}
                      onAddToCart={(p) => addToCart({
                        id: p.id,
                        name: p.name,
                        price: p.price,
                        image: p.images[0] || '/placeholder.svg',
                      })}
                    />
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredProducts.map((product) => (
                    <ProductListItem 
                      key={product.id} 
                      product={product} 
                      storeSlug={storeSlug!}
                      addToCart={addToCart}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </main>

        <ThemedFooter storeName={store.name} storeSlug={store.slug} themeId={themeId} />

        <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} storeSlug={storeSlug!} />
        <WishlistDrawer open={wishlistOpen} onClose={() => setWishlistOpen(false)} storeSlug={storeSlug!} />
      </div>
    </ThemeProvider>
  );
}

// Product Card Component
function ProductCard({ product, storeSlug, addToCart }: { product: Product; storeSlug: string; addToCart: any }) {
  const [isHovered, setIsHovered] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [imageError, setImageError] = useState(false);
  
  const mainImage = !imageError && product.images?.[0] ? product.images[0] : '/placeholder.svg';
  const hoverImage = product.images?.[1] || mainImage;
  const hasDiscount = product.compareAtPrice && product.compareAtPrice > product.price;
  const discountPercent = hasDiscount ? Math.round((1 - product.price / product.compareAtPrice!) * 100) : 0;

  const handleImageError = () => setImageError(true);

  return (
    <div 
      className="group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link to={`/store/${storeSlug}/product/${product.slug}`}>
        <div className="relative aspect-[3/4] overflow-hidden bg-muted mb-3 rounded-lg">
          <img
            src={mainImage}
            alt={product.name}
            onError={handleImageError}
            loading="lazy"
            className={cn(
              "absolute inset-0 w-full h-full object-cover transition-all duration-500",
              isHovered && product.images?.length > 1 ? "opacity-0 scale-105" : "opacity-100 scale-100"
            )}
          />
          {product.images?.length > 1 && !imageError && (
            <img
              src={hoverImage}
              alt={product.name}
              onError={handleImageError}
              loading="lazy"
              className={cn(
                "absolute inset-0 w-full h-full object-cover transition-all duration-500",
                isHovered ? "opacity-100 scale-100" : "opacity-0 scale-105"
              )}
            />
          )}
          
          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {hasDiscount && (
              <Badge className="bg-red-500 hover:bg-red-500 text-white text-[10px] font-semibold px-2 py-0.5">
                -{discountPercent}%
              </Badge>
            )}
            {product.tags?.[0] && !hasDiscount && (
              <Badge variant="secondary" className="text-[10px] font-semibold px-2 py-0.5 capitalize">
                {product.tags[0]}
              </Badge>
            )}
          </div>

          {/* Quick Actions */}
          <div className={cn(
            "absolute bottom-0 left-0 right-0 p-3 transition-all duration-300",
            isHovered ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          )}>
            <Button
              size="sm"
              className="w-full h-10 text-xs font-semibold gap-2 shadow-lg"
              onClick={(e) => {
                e.preventDefault();
                addToCart({
                  id: product.id,
                  name: product.name,
                  price: product.price,
                  image: mainImage,
                });
              }}
            >
              <ShoppingBag className="h-4 w-4" />
              Add to Bag
            </Button>
          </div>

          {/* Wishlist */}
          <button
            onClick={(e) => {
              e.preventDefault();
              setIsWishlisted(!isWishlisted);
            }}
            className={cn(
              "absolute top-3 right-3 p-2.5 bg-background/90 backdrop-blur-sm rounded-full shadow-sm transition-all",
              "hover:bg-background hover:scale-110",
              isHovered || isWishlisted ? "opacity-100" : "opacity-0"
            )}
          >
            <Heart className={cn("h-4 w-4", isWishlisted ? "fill-red-500 text-red-500" : "")} />
          </button>
        </div>

        <div className="space-y-1.5">
          <h3 className="text-sm font-medium line-clamp-2 group-hover:text-primary transition-colors">
            {product.name}
          </h3>
          <div className="flex items-center gap-2">
            <span className="text-base font-bold">${product.price.toFixed(2)}</span>
            {hasDiscount && (
              <span className="text-sm text-muted-foreground line-through">
                ${product.compareAtPrice!.toFixed(2)}
              </span>
            )}
          </div>
        </div>
      </Link>
    </div>
  );
}

// Product List Item Component (for list view)
function ProductListItem({ product, storeSlug, addToCart }: { product: Product; storeSlug: string; addToCart: any }) {
  const [imageError, setImageError] = useState(false);
  const mainImage = !imageError && product.images?.[0] ? product.images[0] : '/placeholder.svg';
  const hasDiscount = product.compareAtPrice && product.compareAtPrice > product.price;
  const discountPercent = hasDiscount ? Math.round((1 - product.price / product.compareAtPrice!) * 100) : 0;

  return (
    <Link 
      to={`/store/${storeSlug}/product/${product.slug}`}
      className="flex gap-6 p-4 bg-card border rounded-lg hover:shadow-lg transition-all group"
    >
      <div className="w-32 h-40 flex-shrink-0 bg-muted rounded-lg overflow-hidden">
        <img 
          src={mainImage} 
          alt={product.name} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={() => setImageError(true)}
          loading="lazy"
        />
      </div>
      <div className="flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between mb-2">
            <h3 className="font-semibold text-lg group-hover:text-primary transition-colors">{product.name}</h3>
            {hasDiscount && (
              <Badge className="bg-red-500 hover:bg-red-500 text-white">-{discountPercent}%</Badge>
            )}
          </div>
          {product.shortDescription && (
            <p className="text-muted-foreground text-sm line-clamp-2 mb-2">{product.shortDescription}</p>
          )}
          {product.tags && product.tags.length > 0 && (
            <div className="flex gap-1.5">
              {product.tags.slice(0, 3).map(tag => (
                <Badge key={tag} variant="outline" className="text-xs capitalize">{tag}</Badge>
              ))}
            </div>
          )}
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold">${product.price.toFixed(2)}</span>
            {hasDiscount && (
              <span className="text-muted-foreground line-through">${product.compareAtPrice!.toFixed(2)}</span>
            )}
          </div>
          <Button
            size="sm"
            className="gap-2"
            onClick={(e) => {
              e.preventDefault();
              addToCart({
                id: product.id,
                name: product.name,
                price: product.price,
                image: mainImage,
              });
            }}
          >
            <ShoppingBag className="h-4 w-4" />
            Add to Bag
          </Button>
        </div>
      </div>
    </Link>
  );
}

// Filter Panel Component
function FilterPanel({
  categories,
  selectedCategories,
  setSelectedCategories,
  tags,
  selectedTags,
  setSelectedTags,
  priceRange,
  setPriceRange,
  maxPrice,
  onClear,
}: {
  categories: Category[];
  selectedCategories: string[];
  setSelectedCategories: (ids: string[]) => void;
  tags: string[];
  selectedTags: string[];
  setSelectedTags: (tags: string[]) => void;
  priceRange: [number, number];
  setPriceRange: (range: [number, number]) => void;
  maxPrice: number;
  onClear: () => void;
}) {
  return (
    <div className="space-y-8">
      {/* Categories */}
      {categories.length > 0 && (
        <div>
          <h3 className="font-semibold mb-4 text-sm uppercase tracking-wider">Categories</h3>
          <div className="space-y-3">
            {categories.map((category) => (
              <label key={category.id} className="flex items-center gap-3 cursor-pointer">
                <Checkbox
                  checked={selectedCategories.includes(category.id)}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      setSelectedCategories([...selectedCategories, category.id]);
                    } else {
                      setSelectedCategories(selectedCategories.filter(id => id !== category.id));
                    }
                  }}
                />
                <span className="text-sm">{category.name}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      <Separator />

      {/* Tags */}
      {tags.length > 0 && (
        <div>
          <h3 className="font-semibold mb-4 text-sm uppercase tracking-wider">Tags</h3>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <Badge
                key={tag}
                variant={selectedTags.includes(tag) ? 'default' : 'outline'}
                className="cursor-pointer"
                onClick={() => {
                  if (selectedTags.includes(tag)) {
                    setSelectedTags(selectedTags.filter(t => t !== tag));
                  } else {
                    setSelectedTags([...selectedTags, tag]);
                  }
                }}
              >
                {tag}
              </Badge>
            ))}
          </div>
        </div>
      )}

      <Separator />

      {/* Price Range */}
      <div>
        <h3 className="font-semibold mb-4 text-sm uppercase tracking-wider">Price</h3>
        <div className="px-2">
          <Slider
            value={[priceRange[0], priceRange[1]]}
            max={maxPrice}
            step={10}
            onValueChange={(value) => setPriceRange([value[0], value[1]])}
          />
          <div className="flex justify-between mt-3 text-sm">
            <span className="font-medium">${priceRange[0]}</span>
            <span className="font-medium">${priceRange[1]}</span>
          </div>
        </div>
      </div>

      {/* Clear Filters */}
      <Button variant="outline" size="sm" className="w-full" onClick={onClear}>
        <X className="h-4 w-4 mr-2" />
        Clear All Filters
      </Button>
    </div>
  );
}

export default function ProductListing() {
  const { storeSlug } = useParams();
  
  return (
    <CartProvider storeSlug={storeSlug}>
      <ProductListingContent />
    </CartProvider>
  );
}
