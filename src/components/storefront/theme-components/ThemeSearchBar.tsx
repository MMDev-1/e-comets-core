// Unified Search Bar with Suggestions - Theme-Aware
// Supports both real data and demo data fallback

import { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ThemeId } from '@/themes/types';
import { supabase } from '@/integrations/supabase/client';
import { getDemoContent } from '@/lib/demoContent';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, X, Clock, TrendingUp, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ThemeSearchBarProps {
  isOpen: boolean;
  onClose: () => void;
  onSearch: (query: string) => void;
  storeSlug: string;
  storeId?: string;
  themeId: ThemeId;
}

interface SearchSuggestion {
  id: string;
  name: string;
  slug: string;
  price?: number;
  image?: string;
  type: 'product' | 'category';
}

const RECENT_SEARCHES_KEY = 'ecomets_recent_searches';
const MAX_RECENT_SEARCHES = 5;

export function ThemeSearchBar({
  isOpen,
  onClose,
  onSearch,
  storeSlug,
  storeId,
  themeId,
}: ThemeSearchBarProps) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasRealData, setHasRealData] = useState<boolean | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const demoContent = getDemoContent(themeId);

  // Load recent searches from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(`${RECENT_SEARCHES_KEY}_${storeSlug}`);
      if (stored) {
        setRecentSearches(JSON.parse(stored));
      }
    } catch (e) {
      // Ignore localStorage errors
    }
  }, [storeSlug]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
    if (!isOpen) {
      setQuery('');
      setSuggestions([]);
    }
  }, [isOpen]);

  // Check if store has real data
  useEffect(() => {
    if (!storeId) {
      setHasRealData(false);
      return;
    }

    async function checkRealData() {
      const { count } = await supabase
        .from('products')
        .select('id', { count: 'exact', head: true })
        .eq('store_id', storeId)
        .eq('is_active', true);
      
      setHasRealData((count || 0) > 0);
    }
    
    checkRealData();
  }, [storeId]);

  // Search demo data
  const searchDemoData = useCallback((searchQuery: string): SearchSuggestion[] => {
    const q = searchQuery.toLowerCase();
    const results: SearchSuggestion[] = [];

    // Search products
    demoContent.products.forEach(p => {
      if (p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)) {
        results.push({
          id: p.id,
          name: p.name,
          slug: p.slug,
          price: p.price,
          image: p.images[0],
          type: 'product',
        });
      }
    });

    // Search categories
    demoContent.categories.forEach(c => {
      if (c.name.toLowerCase().includes(q)) {
        results.push({
          id: c.id,
          name: c.name,
          slug: c.slug,
          image: c.image,
          type: 'category',
        });
      }
    });

    return results.slice(0, 8);
  }, [demoContent]);

  // Search real data
  const searchRealData = useCallback(async (searchQuery: string): Promise<SearchSuggestion[]> => {
    if (!storeId) return [];

    const results: SearchSuggestion[] = [];

    // Search products
    const { data: products } = await supabase
      .from('products')
      .select('id, name, slug, price, images')
      .eq('store_id', storeId)
      .eq('is_active', true)
      .ilike('name', `%${searchQuery}%`)
      .limit(5);

    products?.forEach(p => {
      const images = p.images as string[] | null;
      results.push({
        id: p.id,
        name: p.name,
        slug: p.slug,
        price: p.price,
        image: images?.[0],
        type: 'product',
      });
    });

    // Search categories
    const { data: categories } = await supabase
      .from('categories')
      .select('id, name, slug, image_url')
      .eq('store_id', storeId)
      .eq('is_active', true)
      .ilike('name', `%${searchQuery}%`)
      .limit(3);

    categories?.forEach(c => {
      results.push({
        id: c.id,
        name: c.name,
        slug: c.slug,
        image: c.image_url || undefined,
        type: 'category',
      });
    });

    return results;
  }, [storeId]);

  // Debounced search
  useEffect(() => {
    if (query.length < 2) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        if (hasRealData) {
          const results = await searchRealData(query);
          setSuggestions(results);
        } else {
          const results = searchDemoData(query);
          setSuggestions(results);
        }
      } catch (e) {
        console.error('Search error:', e);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query, hasRealData, searchRealData, searchDemoData]);

  // Save recent search
  const saveRecentSearch = useCallback((searchQuery: string) => {
    try {
      const updated = [searchQuery, ...recentSearches.filter(s => s !== searchQuery)].slice(0, MAX_RECENT_SEARCHES);
      setRecentSearches(updated);
      localStorage.setItem(`${RECENT_SEARCHES_KEY}_${storeSlug}`, JSON.stringify(updated));
    } catch (e) {
      // Ignore localStorage errors
    }
  }, [recentSearches, storeSlug]);

  // Handle form submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      saveRecentSearch(query.trim());
      onSearch(query.trim());
    }
  };

  // Handle suggestion click
  const handleSuggestionClick = (suggestion: SearchSuggestion) => {
    saveRecentSearch(suggestion.name);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="border-t border-border bg-background">
      <div className="container mx-auto px-4 py-4">
        <form onSubmit={handleSubmit} className="relative">
          <div className="flex items-center gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                ref={inputRef}
                type="text"
                placeholder="Search products..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-12 h-12 text-base"
              />
            </div>
            <Button type="button" variant="ghost" size="icon" onClick={onClose}>
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Suggestions Dropdown */}
          {(suggestions.length > 0 || recentSearches.length > 0) && query.length < 2 && (
            <div className="absolute left-0 right-0 top-full mt-2 bg-background border rounded-lg shadow-xl z-50 overflow-hidden">
              {/* Recent Searches */}
              {recentSearches.length > 0 && (
                <div className="p-4 border-b">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                    <Clock className="h-4 w-4" />
                    Recent Searches
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {recentSearches.map((search, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => {
                          setQuery(search);
                          onSearch(search);
                        }}
                        className="px-3 py-1.5 bg-muted rounded-full text-sm hover:bg-muted/80 transition-colors"
                      >
                        {search}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Trending */}
              <div className="p-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                  <TrendingUp className="h-4 w-4" />
                  Popular Searches
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {demoContent.categories.slice(0, 4).map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/store/${storeSlug}/category/${cat.slug}`}
                      onClick={onClose}
                      className="flex items-center gap-2 p-2 rounded-lg hover:bg-muted transition-colors"
                    >
                      <img 
                        src={cat.image} 
                        alt={cat.name}
                        className="w-10 h-10 rounded object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = '/placeholder.svg';
                        }}
                      />
                      <span className="text-sm font-medium">{cat.name}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Search Results */}
          {query.length >= 2 && (
            <div className="absolute left-0 right-0 top-full mt-2 bg-background border rounded-lg shadow-xl z-50 overflow-hidden max-h-[400px] overflow-y-auto">
              {loading ? (
                <div className="p-8 text-center text-muted-foreground">
                  Searching...
                </div>
              ) : suggestions.length > 0 ? (
                <div className="divide-y">
                  {suggestions.map((item) => (
                    <Link
                      key={`${item.type}-${item.id}`}
                      to={item.type === 'product' 
                        ? `/store/${storeSlug}/product/${item.slug}`
                        : `/store/${storeSlug}/category/${item.slug}`
                      }
                      onClick={() => handleSuggestionClick(item)}
                      className="flex items-center gap-4 p-4 hover:bg-muted transition-colors"
                    >
                      {item.image && (
                        <img 
                          src={item.image} 
                          alt={item.name}
                          className="w-14 h-14 rounded object-cover bg-muted"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = '/placeholder.svg';
                          }}
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{item.name}</p>
                        <p className="text-sm text-muted-foreground capitalize">{item.type}</p>
                      </div>
                      {item.price && (
                        <span className="font-semibold">${item.price.toFixed(2)}</span>
                      )}
                    </Link>
                  ))}
                  
                  {/* View All Results */}
                  <button
                    type="submit"
                    className="w-full p-4 text-center text-sm font-medium text-primary hover:bg-muted transition-colors flex items-center justify-center gap-2"
                  >
                    View all results for "{query}"
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="p-8 text-center text-muted-foreground">
                  No results found for "{query}"
                </div>
              )}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
