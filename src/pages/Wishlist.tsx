import { useParams, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { ChevronRight, Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { ThemeId, applyThemeToDocument, getThemeConfig } from '@/lib/themes';
import { WishlistProvider, useWishlist } from '@/hooks/useWishlist';
import { useCart } from '@/hooks/useCart';
import { useToast } from '@/hooks/use-toast';

interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  compare_at_price: number | null;
  images: unknown;
}

function WishlistContent() {
  const { storeSlug } = useParams();
  const { wishlistItems, removeFromWishlist, loading } = useWishlist();
  const { addToCart } = useCart();
  const { toast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [storeId, setStoreId] = useState<string | null>(null);
  const [themeId, setThemeId] = useState<ThemeId>('fashion');

  useEffect(() => {
    async function fetchTheme() {
      if (!storeSlug) return;
      const { data } = await supabase
        .from('stores')
        .select('id, theme')
        .eq('slug', storeSlug)
        .maybeSingle();
      if (data) {
        setStoreId(data.id);
        setThemeId(data.theme as ThemeId);
        applyThemeToDocument(data.theme as ThemeId, false);
      }
    }
    fetchTheme();
    return () => { document.documentElement.removeAttribute('style'); };
  }, [storeSlug]);

  useEffect(() => {
    async function fetchProducts() {
      if (wishlistItems.length === 0) {
        setProducts([]);
        setLoadingProducts(false);
        return;
      }

      const productIds = wishlistItems.map(item => item.product_id);
      const { data } = await supabase
        .from('products')
        .select('id, name, slug, price, compare_at_price, images')
        .in('id', productIds);

      setProducts(data || []);
      setLoadingProducts(false);
    }

    fetchProducts();
  }, [wishlistItems]);

  const handleAddToCart = (product: Product) => {
    const images = product.images as { url: string }[] | null;
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: images?.[0]?.url || '',
    });
    toast({
      title: 'Added to cart',
      description: `${product.name} has been added to your cart.`,
    });
  };

  const handleRemove = async (productId: string) => {
    await removeFromWishlist(productId);
  };

  if (loadingProducts) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" style={{ fontFamily: 'var(--font-body)' }}>
      {/* Header */}
      <div className="border-b border-border/30">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link to={`/store/${storeSlug}`} className="hover:text-foreground transition-colors">
              Home
            </Link>
            <ChevronRight className="h-4 w-4" />
            <span className="text-foreground">Wishlist</span>
          </div>
        </div>
      </div>

      {/* Title */}
      <div className="border-b border-border/30 py-12 md:py-16 text-center">
        <h1 className="text-3xl md:text-4xl font-light text-foreground tracking-[-0.02em]" style={{ fontFamily: 'var(--font-display)' }}>
          My Wishlist
        </h1>
        <p className="mt-2 text-muted-foreground text-sm">
          {products.length} {products.length === 1 ? 'item' : 'items'} saved
        </p>
      </div>

      <div className="container mx-auto px-4 py-8 md:py-12">
        {products.length === 0 ? (
          <div className="text-center py-16">
            <Heart className="h-16 w-16 mx-auto text-muted-foreground/20 mb-6" strokeWidth={1} />
            <h2 className="text-2xl font-light text-foreground mb-3" style={{ fontFamily: 'var(--font-display)' }}>
              Your wishlist is empty
            </h2>
            <p className="text-muted-foreground text-sm mb-8 max-w-md mx-auto">
              Save items you love by clicking the heart icon on any product.
            </p>
            <Button asChild className="h-12 px-8 bg-foreground text-background hover:bg-foreground/90">
              <Link to={`/store/${storeSlug}/products`}>
                Browse Products
              </Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {products.map((product) => {
              const images = product.images as { url: string }[] | null;
              const imageUrl = images?.[0]?.url;
              
              return (
                <div key={product.id} className="group relative">
                  {/* Remove Button */}
                  <button
                    onClick={() => handleRemove(product.id)}
                    disabled={loading}
                    className="absolute top-2 right-2 z-10 p-2 bg-background/80 backdrop-blur-sm rounded-full text-muted-foreground hover:text-destructive transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>

                  {/* Product Image */}
                  <Link to={`/store/${storeSlug}/product/${product.slug}`}>
                    <div className="aspect-[3/4] bg-muted/30 overflow-hidden mb-3">
                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={product.name}
                          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center">
                          <ShoppingBag className="h-12 w-12 text-muted-foreground/20" />
                        </div>
                      )}
                    </div>
                  </Link>

                  {/* Product Info */}
                  <div className="space-y-2">
                    <Link to={`/store/${storeSlug}/product/${product.slug}`}>
                      <h3 className="text-sm font-medium text-foreground line-clamp-2 hover:underline">
                        {product.name}
                      </h3>
                    </Link>
                    
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-foreground">
                        ${product.price.toFixed(2)}
                      </span>
                      {product.compare_at_price && product.compare_at_price > product.price && (
                        <span className="text-sm text-muted-foreground line-through">
                          ${product.compare_at_price.toFixed(2)}
                        </span>
                      )}
                    </div>

                    <Button
                      onClick={() => handleAddToCart(product)}
                      variant="outline"
                      size="sm"
                      className="w-full mt-2"
                    >
                      <ShoppingBag className="h-4 w-4 mr-2" />
                      Add to Cart
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function Wishlist() {
  const { storeSlug } = useParams();
  const [storeId, setStoreId] = useState<string | null>(null);

  useEffect(() => {
    async function fetchStoreId() {
      if (!storeSlug) return;
      const { data } = await supabase
        .from('stores')
        .select('id')
        .eq('slug', storeSlug)
        .maybeSingle();
      if (data) {
        setStoreId(data.id);
      }
    }
    fetchStoreId();
  }, [storeSlug]);

  if (!storeId) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <WishlistProvider storeId={storeId}>
      <WishlistContent />
    </WishlistProvider>
  );
}
