// Enhanced Search Component with Suggestions and Recent Searches
import { useState, useEffect, useRef, useCallback, memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, X, Clock, TrendingUp, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SearchSuggestion {
  id: string;
  name: string;
  slug: string;
  image?: string;
  price: number;
  type: 'product' | 'category';
}

interface SearchWithSuggestionsProps {
  storeId: string;
  storeSlug: string;
  isOpen: boolean;
  onClose: () => void;
  className?: string;
}

const RECENT_SEARCHES_KEY = 'recent_searches';
const MAX_RECENT_SEARCHES = 5;

export const SearchWithSuggestions = memo(function SearchWithSuggestions({
  storeId,
  storeSlug,
  isOpen,
  onClose,
  className,
}: SearchWithSuggestionsProps) {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [categorySuggestions, setCategorySuggestions] = useState<SearchSuggestion[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const debounceRef = useRef<number | null>(null);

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

  // Search products and categories
  const performSearch = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim() || searchQuery.length < 2) {
      setSuggestions([]);
      setCategorySuggestions([]);
      return;
    }

    setLoading(true);
    try {
      // Search products
      const { data: products } = await supabase
        .from('products')
        .select('id, name, slug, images, price')
        .eq('store_id', storeId)
        .eq('is_active', true)
        .ilike('name', `%${searchQuery}%`)
        .limit(5);

      // Search categories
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
          price: 0,
          type: 'category' as const,
        })));
      }
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  }, [storeId]);

  // Debounced search
  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = window.setTimeout(() => {
      performSearch(query);
    }, 300);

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

  const hasResults = suggestions.length > 0 || categorySuggestions.length > 0;
  const showRecent = !query && recentSearches.length > 0;

  if (!isOpen) return null;

  return (
    <div className={cn("w-full", className)}>
      <form onSubmit={handleSubmit} className="relative">
        <div className="relative flex items-center">
          <Search className="absolute left-4 h-5 w-5 text-muted-foreground" />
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
            className="pl-12 pr-12 h-12 text-base bg-muted/50 border-0 focus-visible:ring-1"
          />
          {query && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute right-12 h-8 w-8"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
            >
              <X className="h-4 w-4" />
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute right-2"
            onClick={onClose}
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Dropdown */}
        {showDropdown && (showRecent || hasResults || query.length >= 2) && (
          <div className="absolute left-0 right-0 top-full mt-2 bg-background border rounded-lg shadow-xl z-50 overflow-hidden max-h-[60vh] overflow-y-auto">
            {/* Loading State */}
            {loading && query.length >= 2 && (
              <div className="p-4 text-center text-muted-foreground text-sm">
                Searching...
              </div>
            )}

            {/* Recent Searches */}
            {showRecent && !loading && (
              <div className="p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Recent Searches
                  </span>
                  <button
                    type="button"
                    onClick={clearRecentSearches}
                    className="text-xs text-muted-foreground hover:text-foreground"
                  >
                    Clear
                  </button>
                </div>
                {recentSearches.map((term, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleRecentSearchClick(term)}
                    className="flex items-center gap-3 w-full px-2 py-2 text-sm hover:bg-muted rounded-md transition-colors"
                  >
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    {term}
                  </button>
                ))}
              </div>
            )}

            {/* Category Suggestions */}
            {categorySuggestions.length > 0 && !loading && (
              <div className="p-3 border-b">
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2 block">
                  Categories
                </span>
                {categorySuggestions.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleSuggestionClick(cat)}
                    className="flex items-center gap-3 w-full px-2 py-2 text-sm hover:bg-muted rounded-md transition-colors"
                  >
                    {cat.image ? (
                      <img 
                        src={cat.image} 
                        alt="" 
                        className="w-8 h-8 rounded object-cover"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                      />
                    ) : (
                      <div className="w-8 h-8 rounded bg-muted flex items-center justify-center text-xs font-medium">
                        {cat.name.charAt(0)}
                      </div>
                    )}
                    <span className="font-medium">{cat.name}</span>
                    <ArrowRight className="h-4 w-4 ml-auto text-muted-foreground" />
                  </button>
                ))}
              </div>
            )}

            {/* Product Suggestions */}
            {suggestions.length > 0 && !loading && (
              <div className="p-3">
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2 block">
                  Products
                </span>
                {suggestions.map((product) => (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => handleSuggestionClick(product)}
                    className="flex items-center gap-3 w-full px-2 py-2 hover:bg-muted rounded-md transition-colors"
                  >
                    {product.image ? (
                      <img 
                        src={product.image} 
                        alt="" 
                        className="w-12 h-12 rounded object-cover"
                        onError={(e) => { (e.target as HTMLImageElement).src = '/placeholder.svg'; }}
                      />
                    ) : (
                      <div className="w-12 h-12 rounded bg-muted flex items-center justify-center">
                        <TrendingUp className="h-5 w-5 text-muted-foreground" />
                      </div>
                    )}
                    <div className="flex-1 text-left">
                      <p className="text-sm font-medium line-clamp-1">{product.name}</p>
                      <p className="text-sm text-primary font-semibold">${product.price.toFixed(2)}</p>
                    </div>
                  </button>
                ))}
                
                {/* View All Results */}
                {query && (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    className="flex items-center justify-center gap-2 w-full mt-2 py-2 text-sm font-medium text-primary hover:underline"
                  >
                    View all results for "{query}"
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            )}

            {/* No Results */}
            {query.length >= 2 && !loading && !hasResults && (
              <div className="p-6 text-center">
                <p className="text-muted-foreground mb-2">No results found for "{query}"</p>
                <p className="text-sm text-muted-foreground">Try a different search term</p>
              </div>
            )}
          </div>
        )}
      </form>
    </div>
  );
});

export default SearchWithSuggestions;
