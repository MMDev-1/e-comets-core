// V2 Collection/Category Page Template
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Filter, X, ChevronDown, Grid3X3, LayoutGrid, SlidersHorizontal } from 'lucide-react';
import {
  V2Header,
  V2Footer,
  V2Breadcrumbs,
  V2ProductGrid,
  V2QuickView,
} from '@/components/storefront/v2';
import { V2ProductCardProps } from '../V2ProductCard';
import { Category } from '../V2CategoryGrid';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export interface FilterOption {
  id: string;
  label: string;
  count?: number;
}

export interface FilterGroup {
  id: string;
  name: string;
  type: 'checkbox' | 'color' | 'size' | 'range';
  options?: FilterOption[];
  min?: number;
  max?: number;
}

export interface V2CollectionPageProps {
  store: {
    name: string;
    logo?: string;
  };
  collection: {
    name: string;
    slug: string;
    description?: string;
    image?: string;
    productCount: number;
  };
  products: Omit<V2ProductCardProps, 'onQuickView' | 'onAddToWishlist' | 'onAddToCart'>[];
  categories: Category[];
  filters: FilterGroup[];
  activeFilters?: Record<string, string[]>;
  priceRange?: [number, number];
  sortOptions?: Array<{ value: string; label: string }>;
  currentSort?: string;
  currentPage?: number;
  totalPages?: number;
  isLoading?: boolean;
  cartItemCount?: number;
  wishlistCount?: number;
  wishlistedIds?: string[];
  onFilterChange?: (filterId: string, values: string[]) => void;
  onPriceRangeChange?: (range: [number, number]) => void;
  onSortChange?: (sort: string) => void;
  onPageChange?: (page: number) => void;
  onQuickView?: (id: string) => void;
  onAddToWishlist?: (id: string) => void;
  onAddToCart?: (id: string, variantId?: string) => void;
  onLoadMore?: () => void;
  hasMore?: boolean;
}

const defaultSortOptions = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'bestselling', label: 'Best Selling' },
];

export function V2CollectionPage({
  store,
  collection,
  products,
  categories,
  filters,
  activeFilters = {},
  priceRange,
  sortOptions = defaultSortOptions,
  currentSort = 'featured',
  isLoading = false,
  cartItemCount = 0,
  wishlistCount = 0,
  wishlistedIds = [],
  onFilterChange,
  onPriceRangeChange,
  onSortChange,
  onQuickView,
  onAddToWishlist,
  onAddToCart,
  onLoadMore,
  hasMore = false,
}: V2CollectionPageProps) {
  const [quickViewProduct, setQuickViewProduct] = useState<typeof products[0] | null>(null);
  const [columns, setColumns] = useState<2 | 3 | 4>(4);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [localPriceRange, setLocalPriceRange] = useState<[number, number]>(priceRange || [0, 1000]);

  const handleQuickView = (id: string) => {
    const product = products.find((p) => p.id === id);
    if (product) {
      setQuickViewProduct(product);
      onQuickView?.(id);
    }
  };

  const activeFilterCount = Object.values(activeFilters).flat().length;

  const renderFilterGroup = (filter: FilterGroup) => {
    switch (filter.type) {
      case 'checkbox':
        return (
          <div key={filter.id} className="py-4 border-b border-border">
            <h4 className="font-medium text-foreground mb-3">{filter.name}</h4>
            <div className="space-y-2">
              {filter.options?.map((option) => (
                <label key={option.id} className="flex items-center gap-2 cursor-pointer group">
                  <Checkbox
                    checked={activeFilters[filter.id]?.includes(option.id)}
                    onCheckedChange={(checked) => {
                      const current = activeFilters[filter.id] || [];
                      const newValues = checked
                        ? [...current, option.id]
                        : current.filter((v) => v !== option.id);
                      onFilterChange?.(filter.id, newValues);
                    }}
                  />
                  <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">
                    {option.label}
                  </span>
                  {option.count !== undefined && (
                    <span className="text-xs text-muted-foreground ml-auto">({option.count})</span>
                  )}
                </label>
              ))}
            </div>
          </div>
        );

      case 'color':
        return (
          <div key={filter.id} className="py-4 border-b border-border">
            <h4 className="font-medium text-foreground mb-3">{filter.name}</h4>
            <div className="flex flex-wrap gap-2">
              {filter.options?.map((option) => (
                <button
                  key={option.id}
                  className={cn(
                    'w-8 h-8 rounded-full border-2 transition-all',
                    activeFilters[filter.id]?.includes(option.id)
                      ? 'border-primary ring-2 ring-primary/20'
                      : 'border-border hover:border-primary/50'
                  )}
                  style={{ backgroundColor: option.id }}
                  title={option.label}
                  onClick={() => {
                    const current = activeFilters[filter.id] || [];
                    const newValues = current.includes(option.id)
                      ? current.filter((v) => v !== option.id)
                      : [...current, option.id];
                    onFilterChange?.(filter.id, newValues);
                  }}
                />
              ))}
            </div>
          </div>
        );

      case 'size':
        return (
          <div key={filter.id} className="py-4 border-b border-border">
            <h4 className="font-medium text-foreground mb-3">{filter.name}</h4>
            <div className="flex flex-wrap gap-2">
              {filter.options?.map((option) => (
                <Button
                  key={option.id}
                  size="sm"
                  variant={activeFilters[filter.id]?.includes(option.id) ? 'default' : 'outline'}
                  onClick={() => {
                    const current = activeFilters[filter.id] || [];
                    const newValues = current.includes(option.id)
                      ? current.filter((v) => v !== option.id)
                      : [...current, option.id];
                    onFilterChange?.(filter.id, newValues);
                  }}
                >
                  {option.label}
                </Button>
              ))}
            </div>
          </div>
        );

      case 'range':
        return (
          <div key={filter.id} className="py-4 border-b border-border">
            <h4 className="font-medium text-foreground mb-3">{filter.name}</h4>
            <div className="px-2">
              <Slider
                value={localPriceRange}
                min={filter.min || 0}
                max={filter.max || 1000}
                step={10}
                onValueChange={(value) => setLocalPriceRange(value as [number, number])}
                onValueCommit={(value) => onPriceRangeChange?.(value as [number, number])}
              />
              <div className="flex justify-between mt-2 text-sm text-muted-foreground">
                <span>${localPriceRange[0]}</span>
                <span>${localPriceRange[1]}</span>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const FilterSidebar = () => (
    <div className="w-full">
      {/* Active Filters */}
      {activeFilterCount > 0 && (
        <div className="pb-4 border-b border-border">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-foreground">Active Filters</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                Object.keys(activeFilters).forEach((key) => {
                  onFilterChange?.(key, []);
                });
              }}
            >
              Clear All
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {Object.entries(activeFilters).map(([groupId, values]) =>
              values.map((value) => {
                const group = filters.find((f) => f.id === groupId);
                const option = group?.options?.find((o) => o.id === value);
                return (
                  <Badge key={`${groupId}-${value}`} variant="secondary" className="gap-1">
                    {option?.label || value}
                    <X
                      className="h-3 w-3 cursor-pointer"
                      onClick={() => {
                        onFilterChange?.(
                          groupId,
                          values.filter((v) => v !== value)
                        );
                      }}
                    />
                  </Badge>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Filter Groups */}
      {filters.map(renderFilterGroup)}
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <V2Header
        storeName={store.name}
        logo={store.logo}
        navigation={categories.map(c => ({ id: c.id, label: c.name, href: `/categories/${c.slug}` }))}
        cartCount={cartItemCount}
        wishlistCount={wishlistCount}
      />

      {/* Collection Header */}
      {collection.image && (
        <div className="relative h-48 md:h-64 overflow-hidden">
          <img
            src={collection.image}
            alt={collection.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <div className="text-center text-white">
              <h1 className="text-3xl md:text-4xl font-bold">{collection.name}</h1>
              <p className="mt-2 text-white/80">{collection.productCount} Products</p>
            </div>
          </div>
        </div>
      )}

      <div className="container px-4 py-6">
        {/* Breadcrumbs */}
        <V2Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Collections', href: '/collections' },
            { label: collection.name, href: `/collections/${collection.slug}` },
          ]}
        />

        {/* Collection Title (if no image) */}
        {!collection.image && (
          <div className="mt-6 mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-foreground">{collection.name}</h1>
            {collection.description && (
              <p className="mt-2 text-muted-foreground max-w-2xl">{collection.description}</p>
            )}
          </div>
        )}

        {/* Toolbar */}
        <div className="flex items-center justify-between py-4 border-b border-border mt-6">
          <div className="flex items-center gap-4">
            {/* Mobile Filter Button */}
            <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" className="lg:hidden">
                  <SlidersHorizontal className="h-4 w-4 mr-2" />
                  Filters
                  {activeFilterCount > 0 && (
                    <Badge variant="secondary" className="ml-2">
                      {activeFilterCount}
                    </Badge>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-80">
                <SheetHeader>
                  <SheetTitle>Filters</SheetTitle>
                </SheetHeader>
                <div className="mt-4 overflow-y-auto max-h-[calc(100vh-8rem)]">
                  <FilterSidebar />
                </div>
              </SheetContent>
            </Sheet>

            <span className="text-sm text-muted-foreground hidden md:inline">
              {collection.productCount} products
            </span>
          </div>

          <div className="flex items-center gap-4">
            {/* Sort */}
            <Select value={currentSort} onValueChange={onSortChange}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                {sortOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Grid View Toggle */}
            <div className="hidden md:flex items-center gap-1 border border-border rounded-md p-1">
              {[2, 3, 4].map((col) => (
                <Button
                  key={col}
                  size="icon"
                  variant={columns === col ? 'default' : 'ghost'}
                  className="h-8 w-8"
                  onClick={() => setColumns(col as 2 | 3 | 4)}
                >
                  {col === 2 ? <LayoutGrid className="h-4 w-4" /> : <Grid3X3 className="h-4 w-4" />}
                </Button>
              ))}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex gap-8 mt-6">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block w-64 flex-shrink-0">
            <FilterSidebar />
          </aside>

          {/* Product Grid */}
          <div className="flex-1">
            <V2ProductGrid
              products={products}
              columns={columns}
              isLoading={isLoading}
              hasMore={hasMore}
              onLoadMore={onLoadMore}
              onQuickView={handleQuickView}
              onAddToWishlist={onAddToWishlist}
              onAddToCart={onAddToCart}
              wishlistedIds={wishlistedIds}
            />
          </div>
        </div>
      </div>

      {/* Footer */}
      <V2Footer storeName={store.name} />

      {/* Quick View Modal */}
      {quickViewProduct && (
        <V2QuickView
          isOpen={!!quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
          product={quickViewProduct}
          onAddToCart={onAddToCart}
          onAddToWishlist={onAddToWishlist}
          isWishlisted={wishlistedIds.includes(quickViewProduct.id)}
        />
      )}
    </div>
  );
}
