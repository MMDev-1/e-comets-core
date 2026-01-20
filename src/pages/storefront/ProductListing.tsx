// Product Listing with Filters - Fashion Style
import { useState, useEffect, useMemo } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { ThemeProvider, applyTheme, getThemeOrDefault } from '@/themes';
import { Product, Category } from '@/themes/types';
import { FashionHeader } from '@/components/storefront/fashion/FashionHeader';
import { FashionFooter } from '@/components/storefront/fashion/FashionFooter';
import { FashionProductCard } from '@/components/storefront/fashion/FashionProductCard';
import { CartDrawer } from '@/components/storefront/common/CartDrawer';
import { WishlistDrawer } from '@/components/storefront/common/WishlistDrawer';
import { MegaMenu } from '@/components/storefront/common/MegaMenu';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { useCart } from '@/hooks/useCart';
import { Loader2, SlidersHorizontal, Grid3X3, LayoutGrid, X } from 'lucide-react';

export default function ProductListing() {
  const { storeSlug, categorySlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [store, setStore] = useState<any>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [currentCategory, setCurrentCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const { cartItems } = useCart();

  // Filter state
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'newest');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [gridCols, setGridCols] = useState<2 | 3 | 4>(4);

  useEffect(() => {
    if (storeSlug) loadData();
  }, [storeSlug, categorySlug]);

  useEffect(() => {
    if (store) {
      const themeId = (store.settings as any)?.themeId || 'fashion';
      applyTheme(getThemeOrDefault(themeId));
    }
  }, [store]);

  async function loadData() {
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
      .select('id, name, slug, price, compare_at_price, images, description, tags, category_id')
      .eq('store_id', storeData.id)
      .eq('is_active', true);

    if (categorySlug && categoriesData) {
      const cat = categoriesData.find(c => c.slug === categorySlug);
      if (cat) query = query.eq('category_id', cat.id);
    }

    const { data: productsData } = await query.limit(100);

    if (productsData) {
      setProducts(productsData.map(p => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        price: p.price,
        compareAtPrice: p.compare_at_price || undefined,
        images: Array.isArray(p.images) ? p.images as string[] : [],
        tags: p.tags || [],
        category: p.category_id || undefined,
      })));

      // Set price range based on products
      if (productsData.length > 0) {
        const prices = productsData.map(p => p.price);
        setPriceRange([0, Math.max(...prices) + 50]);
      }
    }

    setLoading(false);
  }

  // Apply filters and sorting
  const filteredProducts = useMemo(() => {
    let result = [...products];

    // Filter by price
    result = result.filter(p => p.price >= priceRange[0] && p.price <= priceRange[1]);

    // Filter by selected categories
    if (selectedCategories.length > 0) {
      result = result.filter(p => p.category && selectedCategories.includes(p.category));
    }

    // Sort
    switch (sortBy) {
      case 'price-low':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'name':
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        // newest - keep original order
        break;
    }

    return result;
  }, [products, priceRange, selectedCategories, sortBy]);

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
    2: 'grid-cols-2',
    3: 'grid-cols-2 md:grid-cols-3',
    4: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
  };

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

          {/* Page Title */}
          <h1 className="text-3xl md:text-4xl font-bold mb-8 uppercase tracking-tight">
            {currentCategory?.name || 'All Products'}
          </h1>

          {/* Toolbar */}
          <div className="flex items-center justify-between mb-6 pb-4 border-b">
            <div className="flex items-center gap-4">
              {/* Mobile Filter Button */}
              <Sheet open={filterOpen} onOpenChange={setFilterOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" size="sm" className="lg:hidden">
                    <SlidersHorizontal className="h-4 w-4 mr-2" />
                    Filters
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-80">
                  <SheetHeader>
                    <SheetTitle>Filters</SheetTitle>
                  </SheetHeader>
                  <FilterPanel
                    categories={categories}
                    selectedCategories={selectedCategories}
                    setSelectedCategories={setSelectedCategories}
                    priceRange={priceRange}
                    setPriceRange={setPriceRange}
                    maxPrice={Math.max(...products.map(p => p.price), 1000)}
                  />
                </SheetContent>
              </Sheet>

              <span className="text-sm text-muted-foreground">
                {filteredProducts.length} products
              </span>
            </div>

            <div className="flex items-center gap-4">
              {/* Grid Toggle */}
              <div className="hidden md:flex items-center gap-1">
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

              {/* Sort */}
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-[160px] h-9">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest</SelectItem>
                  <SelectItem value="price-low">Price: Low to High</SelectItem>
                  <SelectItem value="price-high">Price: High to Low</SelectItem>
                  <SelectItem value="name">Name A-Z</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex gap-8">
            {/* Desktop Filters */}
            <aside className="hidden lg:block w-64 flex-shrink-0">
              <FilterPanel
                categories={categories}
                selectedCategories={selectedCategories}
                setSelectedCategories={setSelectedCategories}
                priceRange={priceRange}
                setPriceRange={setPriceRange}
                maxPrice={Math.max(...products.map(p => p.price), 1000)}
              />
            </aside>

            {/* Product Grid */}
            <div className="flex-1">
              {filteredProducts.length === 0 ? (
                <div className="text-center py-16">
                  <p className="text-lg text-muted-foreground">No products found</p>
                  <Button
                    variant="outline"
                    className="mt-4"
                    onClick={() => {
                      setSelectedCategories([]);
                      setPriceRange([0, 1000]);
                    }}
                  >
                    Clear Filters
                  </Button>
                </div>
              ) : (
                <div className={`grid ${gridColsClass[gridCols]} gap-4 md:gap-6`}>
                  {filteredProducts.map((product) => (
                    <FashionProductCard
                      key={product.id}
                      product={product}
                      storeSlug={storeSlug!}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </main>

        <FashionFooter storeName={store.name} storeSlug={store.slug} />

        <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} storeSlug={storeSlug!} />
        <WishlistDrawer open={wishlistOpen} onClose={() => setWishlistOpen(false)} storeSlug={storeSlug!} />
        <MegaMenu open={megaMenuOpen} onClose={() => setMegaMenuOpen(false)} categories={categories} storeSlug={storeSlug!} />
      </div>
    </ThemeProvider>
  );
}

// Filter Panel Component
function FilterPanel({
  categories,
  selectedCategories,
  setSelectedCategories,
  priceRange,
  setPriceRange,
  maxPrice,
}: {
  categories: Category[];
  selectedCategories: string[];
  setSelectedCategories: (ids: string[]) => void;
  priceRange: [number, number];
  setPriceRange: (range: [number, number]) => void;
  maxPrice: number;
}) {
  return (
    <div className="space-y-8">
      {/* Categories */}
      {categories.length > 0 && (
        <div>
          <h3 className="font-semibold mb-4 uppercase text-sm tracking-wider">Categories</h3>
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

      {/* Price Range */}
      <div>
        <h3 className="font-semibold mb-4 uppercase text-sm tracking-wider">Price</h3>
        <div className="px-2">
          <Slider
            value={[priceRange[1]]}
            max={maxPrice}
            step={10}
            onValueChange={(value) => setPriceRange([0, value[0]])}
          />
          <div className="flex justify-between mt-2 text-sm text-muted-foreground">
            <span>$0</span>
            <span>${priceRange[1]}</span>
          </div>
        </div>
      </div>

      {/* Clear Filters */}
      {(selectedCategories.length > 0 || priceRange[1] < maxPrice) && (
        <Button
          variant="outline"
          size="sm"
          className="w-full"
          onClick={() => {
            setSelectedCategories([]);
            setPriceRange([0, maxPrice]);
          }}
        >
          <X className="h-4 w-4 mr-2" />
          Clear All
        </Button>
      )}
    </div>
  );
}
