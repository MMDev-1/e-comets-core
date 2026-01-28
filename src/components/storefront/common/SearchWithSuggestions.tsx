// Enhanced Search Component with Demo Data Support
import { useState, useEffect, useRef, useCallback, memo, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { getDemoContent, DemoProduct, DemoCategory } from '@/lib/demoContent';
import { ThemeId } from '@/themes/types';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, X, Clock, ArrowRight, Star, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SearchSuggestion {
  id: string;
  name: string;
  slug: string;
  image?: string;
  price?: number;
  type: 'product' | 'category';
  rating?: number;
}

interface SearchWithSuggestionsProps {
  storeId?: string;
  storeSlug: string;
  themeId?: ThemeId;
  isOpen: boolean;
  onClose: () => void;
  className?: string;
  /** When true, search bar is always visible without close button (embedded mode) */
  embedded?: boolean;
}

const RECENT_SEARCHES_KEY = 'recent_searches';
const MAX_RECENT_SEARCHES = 5;

export const SearchWithSuggestions = memo(function SearchWithSuggestions({
  storeId,
  storeSlug,
  themeId = 'fashion',
  isOpen,
  onClose,
  className,
  embedded = false,
}: SearchWithSuggestionsProps) {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [categorySuggestions, setCategorySuggestions] = useState<SearchSuggestion[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [hasRealData, setHasRealData] = useState<boolean | null>(null);
  const debounceRef = useRef<number | null>(null);

  const demoContent = useMemo(() => getDemoContent(themeId), [themeId]);

  // Check if store has real data on mount
  useEffect(() => {
    if (!storeId) {
      setHasRealData(false);
      return;
    }
    
    const checkRealData = async () => {
      const { count } = await supabase
        .from('products')
        .select('id', { count: 'exact', head: true })
        .eq('store_id', storeId)
        .eq('is_active', true);
      setHasRealData((count || 0) > 0);
    };
    checkRealData();
  }, [storeId]);

  // Load recent searches from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(`${RECENT_SEARCHES_KEY}_${storeSlug}`);
    if (stored) {
      try {
        setRecentSearches(JSON.parse(stored));
      } catch {
        setRecentSearches([]);
      }
    }
  }, [storeSlug]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  // Search in demo data
  const searchDemoData = useCallback((searchQuery: string): { products: SearchSuggestion[], categories: SearchSuggestion[] } => {
    const q = searchQuery.toLowerCase();
    
    const products = demoContent.products
      .filter(p => 
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.tags?.some(t => t.toLowerCase().includes(q))
      )
      .slice(0, 5)
      .map(p => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        image: p.images[0],
        price: p.price,
        type: 'product' as const,
        rating: p.rating,
      }));

    const categories = demoContent.categories
      .filter(c => c.name.toLowerCase().includes(q))
      .slice(0, 3)
      .map(c => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        image: c.image,
        type: 'category' as const,
      }));

    return { products, categories };
  }, [demoContent]);

  // Search products and categories
  const performSearch = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim() || searchQuery.length < 2) {
      setSuggestions([]);
      setCategorySuggestions([]);
      return;
    }

    setLoading(true);

    try {
      // If no real data, search demo content
      if (hasRealData === false) {
        const { products, categories } = searchDemoData(searchQuery);
        setSuggestions(products);
        setCategorySuggestions(categories);
        setLoading(false);
        return;
      }

      // Search real products
      const { data: products } = await supabase
        .from('products')
        .select('id, name, slug, images, price')
        .eq('store_id', storeId)
        .eq('is_active', true)
        .ilike('name', `%${searchQuery}%`)
        .limit(5);

      // Search real categories
      const { data: categories } = await supabase
        .from('categories')
        .select('id, name, slug, image_url')
        .eq('store_id', storeId)
        .eq('is_active', true)
        .ilike('name', `%${searchQuery}%`)
        .limit(3);

      if (products) {
        setSuggestions(products.map(p => ({
          id: p.id,
          name: p.name,
          slug: p.slug,
          image: Array.isArray(p.images) && p.images.length > 0 ? (p.images[0] as string) : undefined,
          price: p.price,
          type: 'product' as const,
        })));
      }

      if (categories) {
        setCategorySuggestions(categories.map(c => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          image: c.image_url || undefined,
          type: 'category' as const,
        })));
      }

      // If no results from real data, fallback to demo
      if ((!products || products.length === 0) && (!categories || categories.length === 0)) {
        const demoResults = searchDemoData(searchQuery);
        setSuggestions(demoResults.products);
        setCategorySuggestions(demoResults.categories);
      }
    } catch (error) {
      console.error('Search error:', error);
      // Fallback to demo on error
      const { products, categories } = searchDemoData(searchQuery);
      setSuggestions(products);
      setCategorySuggestions(categories);
    } finally {
      setLoading(false);
    }
  }, [storeId, hasRealData, searchDemoData]);

  // Debounced search
  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = window.setTimeout(() => {
      performSearch(query);
    }, 200);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [query, performSearch]);

  const saveRecentSearch = (searchTerm: string) => {
    const updated = [searchTerm, ...recentSearches.filter(s => s !== searchTerm)].slice(0, MAX_RECENT_SEARCHES);
    setRecentSearches(updated);
    localStorage.setItem(`${RECENT_SEARCHES_KEY}_${storeSlug}`, JSON.stringify(updated));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      saveRecentSearch(query.trim());
      navigate(`/store/${storeSlug}/products?search=${encodeURIComponent(query)}`);
      onClose();
      setQuery('');
    }
  };

  const handleSuggestionClick = (suggestion: SearchSuggestion) => {
    saveRecentSearch(suggestion.name);
    if (suggestion.type === 'product') {
      navigate(`/store/${storeSlug}/product/${suggestion.slug}`);
    } else {
      navigate(`/store/${storeSlug}/category/${suggestion.slug}`);
    }
    onClose();
    setQuery('');
  };

  const handleRecentSearchClick = (term: string) => {
    setQuery(term);
    navigate(`/store/${storeSlug}/products?search=${encodeURIComponent(term)}`);
    onClose();
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem(`${RECENT_SEARCHES_KEY}_${storeSlug}`);
  };

  // Trending/popular searches for empty state
  const trendingSearches = useMemo(() => {
    return demoContent.products.slice(0, 4).map(p => p.tags?.[0] || p.category).filter(Boolean);
  }, [demoContent]);

  const hasResults = suggestions.length > 0 || categorySuggestions.length > 0;
  const showRecent = !query && recentSearches.length > 0;
  const showTrending = !query && !showRecent && trendingSearches.length > 0;

  // For embedded mode, always show. For toggleable mode, respect isOpen
  if (!embedded && !isOpen) return null;

  return (
    <div className={cn("w-full", className)}>
      <form onSubmit={handleSubmit} className="relative">
        <div className="relative flex items-center">
          <Search className="absolute left-4 h-5 w-5 text-muted-foreground pointer-events-none" />
          <Input
            ref={inputRef}
            type="text"
            placeholder="Search products, categories..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setShowDropdown(true);
            }}
            onFocus={() => setShowDropdown(true)}
            className={cn(
              "pl-12 h-12 text-base border-0 bg-muted/50 focus-visible:ring-1 focus-visible:ring-primary/30 rounded-lg",
              embedded ? "pr-12" : "pr-20"
            )}
          />
          {query && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className={cn("absolute h-8", embedded ? "right-2" : "right-12")}
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
            >
              Clear
            </Button>
          )}
          {!embedded && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute right-2"
              onClick={onClose}
            >
              <X className="h-5 w-5" />
            </Button>
          )}
        </div>

        {/* Dropdown */}
        {showDropdown && (showRecent || showTrending || hasResults || (query.length >= 2 && !loading)) && (
          <div className="absolute left-0 right-0 top-full mt-2 bg-background border rounded-xl shadow-2xl z-50 overflow-hidden max-h-[70vh] overflow-y-auto">
            {/* Loading State */}
            {loading && query.length >= 2 && (
              <div className="p-6 text-center">
                <div className="inline-flex items-center gap-2 text-muted-foreground text-sm">
                  <div className="h-4 w-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                  Searching...
                </div>
              </div>
            )}

            {/* Trending Searches */}
            {showTrending && !loading && (
              <div className="p-4">
                <div className="flex items-center gap-2 mb-3">
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Trending
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {trendingSearches.map((term, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        setQuery(term);
                        performSearch(term);
                      }}
                      className="px-3 py-1.5 text-sm bg-muted hover:bg-muted/80 rounded-full transition-colors"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Recent Searches */}
            {showRecent && !loading && (
              <div className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Recent
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={clearRecentSearches}
                    className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Clear all
                  </button>
                </div>
                <div className="space-y-1">
                  {recentSearches.map((term, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => handleRecentSearchClick(term)}
                      className="flex items-center gap-3 w-full px-3 py-2.5 text-sm hover:bg-muted rounded-lg transition-colors text-left"
                    >
                      <Clock className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                      <span className="flex-1 truncate">{term}</span>
                      <ArrowRight className="h-4 w-4 text-muted-foreground" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Category Suggestions */}
            {categorySuggestions.length > 0 && !loading && (
              <div className="p-4 border-t border-border/50">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 block">
                  Categories
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {categorySuggestions.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleSuggestionClick(cat)}
                      className="flex flex-col items-center gap-2 p-3 text-center hover:bg-muted rounded-lg transition-colors group"
                    >
                      {cat.image ? (
                        <div className="w-12 h-12 rounded-full overflow-hidden bg-muted">
                          <img 
                            src={cat.image} 
                            alt={cat.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                          />
                        </div>
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center text-lg font-bold text-muted-foreground">
                          {cat.name.charAt(0)}
                        </div>
                      )}
                      <span className="text-xs font-medium line-clamp-1">{cat.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Product Suggestions */}
            {suggestions.length > 0 && !loading && (
              <div className="p-4 border-t border-border/50">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 block">
                  Products
                </span>
                <div className="space-y-1">
                  {suggestions.map((product) => (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => handleSuggestionClick(product)}
                      className="flex items-center gap-4 w-full p-3 hover:bg-muted rounded-lg transition-colors group"
                    >
                      <div className="w-14 h-14 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                        {product.image ? (
                          <img 
                            src={product.image} 
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                            onError={(e) => { (e.target as HTMLImageElement).src = '/placeholder.svg'; }}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                            <Search className="h-5 w-5" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 text-left min-w-0">
                        <p className="text-sm font-medium line-clamp-1 group-hover:text-primary transition-colors">
                          {product.name}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          {product.price !== undefined && (
                            <span className="text-sm font-semibold text-primary">
                              ${product.price.toFixed(2)}
                            </span>
                          )}
                          {product.rating && (
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Star className="h-3 w-3 fill-warning text-warning" />
                              {product.rating}
                            </div>
                          )}
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors flex-shrink-0" />
                    </button>
                  ))}
                </div>
                
                {/* View All Results */}
                {query && (
                  <button
                    type="submit"
                    className="flex items-center justify-center gap-2 w-full mt-3 py-3 text-sm font-medium text-primary hover:bg-primary/5 rounded-lg transition-colors"
                  >
                    View all results for "{query}"
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            )}

            {/* No Results */}
            {query.length >= 2 && !loading && !hasResults && (
              <div className="p-8 text-center">
                <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-3">
                  <Search className="h-5 w-5 text-muted-foreground" />
                </div>
                <p className="font-medium mb-1">No results for "{query}"</p>
                <p className="text-sm text-muted-foreground">
                  Try a different search term or browse our categories
                </p>
              </div>
            )}
          </div>
        )}
      </form>
    </div>
  );
});

export default SearchWithSuggestions;
