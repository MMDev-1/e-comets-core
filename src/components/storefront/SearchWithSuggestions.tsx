import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { Search, X, Package, ArrowRight, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  images: string[];
}

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface SearchWithSuggestionsProps {
  storeId: string;
  storeSlug: string;
  placeholder?: string;
  onClose?: () => void;
  fullScreen?: boolean;
}

export function SearchWithSuggestions({ 
  storeId, 
  storeSlug, 
  placeholder = 'Search products...', 
  onClose,
  fullScreen = false
}: SearchWithSuggestionsProps) {
  const [query, setQuery] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (fullScreen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [fullScreen]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowResults(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (query.trim().length >= 2) {
        searchProducts();
      } else {
        setProducts([]);
        setCategories([]);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  async function searchProducts() {
    setLoading(true);
    
    const [productsRes, categoriesRes] = await Promise.all([
      supabase
        .from('products')
        .select('id, name, slug, price, images')
        .eq('store_id', storeId)
        .eq('is_active', true)
        .ilike('name', `%${query}%`)
        .limit(5),
      supabase
        .from('categories')
        .select('id, name, slug')
        .eq('store_id', storeId)
        .eq('is_active', true)
        .ilike('name', `%${query}%`)
        .limit(3),
    ]);

    setProducts((productsRes.data as Product[]) || []);
    setCategories((categoriesRes.data as Category[]) || []);
    setShowResults(true);
    setLoading(false);
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/store/${storeSlug}/products?search=${encodeURIComponent(query)}`);
      setShowResults(false);
      onClose?.();
    }
  };

  const handleProductClick = () => {
    setShowResults(false);
    setQuery('');
    onClose?.();
  };

  const hasResults = products.length > 0 || categories.length > 0;

  return (
    <div ref={containerRef} className={`relative ${fullScreen ? 'w-full' : ''}`}>
      <form onSubmit={handleSubmit} className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.length >= 2 && setShowResults(true)}
          placeholder={placeholder}
          className={`pl-10 pr-10 ${fullScreen ? 'h-14 text-lg' : 'h-10'}`}
        />
        {query && (
          <button
            type="button"
            onClick={() => { setQuery(''); setShowResults(false); }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </form>

      {/* Results Dropdown */}
      <AnimatePresence>
        {showResults && query.length >= 2 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`absolute top-full left-0 right-0 mt-2 bg-background border rounded-lg shadow-lg overflow-hidden z-50 ${
              fullScreen ? 'max-h-[70vh]' : 'max-h-96'
            }`}
          >
            {loading ? (
              <div className="p-8 flex items-center justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : hasResults ? (
              <div className="divide-y">
                {/* Categories */}
                {categories.length > 0 && (
                  <div className="p-3">
                    <p className="text-xs font-medium text-muted-foreground uppercase mb-2">Categories</p>
                    <div className="flex flex-wrap gap-2">
                      {categories.map((cat) => (
                        <Link
                          key={cat.id}
                          to={`/store/${storeSlug}/products?category=${cat.slug}`}
                          onClick={handleProductClick}
                          className="px-3 py-1.5 bg-muted rounded-full text-sm hover:bg-primary hover:text-primary-foreground transition-colors"
                        >
                          {cat.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* Products */}
                {products.length > 0 && (
                  <div className="p-3">
                    <p className="text-xs font-medium text-muted-foreground uppercase mb-2">Products</p>
                    <div className="space-y-2">
                      {products.map((product) => (
                        <Link
                          key={product.id}
                          to={`/store/${storeSlug}/product/${product.slug}`}
                          onClick={handleProductClick}
                          className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted transition-colors"
                        >
                          <div className="h-12 w-12 bg-muted rounded flex-shrink-0">
                            {product.images?.[0] ? (
                              <img 
                                src={product.images[0]} 
                                alt={product.name} 
                                className="h-full w-full object-cover rounded"
                              />
                            ) : (
                              <div className="h-full w-full flex items-center justify-center">
                                <Package className="h-5 w-5 text-muted-foreground" />
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{product.name}</p>
                            <p className="text-sm text-muted-foreground">${product.price.toFixed(2)}</p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* View All */}
                <div className="p-3">
                  <Button
                    variant="ghost"
                    className="w-full justify-between"
                    onClick={() => {
                      navigate(`/store/${storeSlug}/products?search=${encodeURIComponent(query)}`);
                      handleProductClick();
                    }}
                  >
                    View all results for "{query}"
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center">
                <Package className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">No results found for "{query}"</p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
