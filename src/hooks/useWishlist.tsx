import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { isLaravelAuthEnabled } from '@/lib/laravelApi';
import { useAuth } from './useAuth';
import { useToast } from './use-toast';

interface WishlistItem {
  id: string;
  product_id: string;
  store_id: string;
  created_at: string;
}

interface WishlistContextType {
  wishlistItems: WishlistItem[];
  isInWishlist: (productId: string) => boolean;
  addToWishlist: (productId: string, storeId: string) => Promise<void>;
  removeFromWishlist: (productId: string) => Promise<void>;
  toggleWishlist: (productId: string, storeId: string) => Promise<void>;
  loading: boolean;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({ children, storeId }: { children: ReactNode; storeId?: string }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [customerId, setCustomerId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Get customer ID for logged in user
  useEffect(() => {
    async function fetchCustomerId() {
      if (!user || !storeId) {
        setCustomerId(null);
        setWishlistItems([]);
        return;
      }

      // Laravel mode: no wishlists endpoint yet — wishlist is local-only
      if (isLaravelAuthEnabled()) return;

      const { data } = await supabase
        .from('customers')
        .select('id')
        .eq('user_id', user.id)
        .eq('store_id', storeId)
        .maybeSingle();

      if (data) {
        setCustomerId(data.id);
      }
    }

    fetchCustomerId();
  }, [user, storeId]);

  // Fetch wishlist items
  useEffect(() => {
    async function fetchWishlist() {
      if (!customerId) {
        setWishlistItems([]);
        return;
      }

      const { data } = await supabase
        .from('wishlists')
        .select('*')
        .eq('customer_id', customerId);

      setWishlistItems(data || []);
    }

    fetchWishlist();
  }, [customerId]);

  const isInWishlist = (productId: string) => {
    return wishlistItems.some(item => item.product_id === productId);
  };

  const addToWishlist = async (productId: string, storeId: string) => {
    if (isLaravelAuthEnabled()) return; // wishlist not yet implemented in Laravel

    if (!customerId) {
      toast({
        title: 'Sign in required',
        description: 'Please sign in to add items to your wishlist.',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    const { data, error } = await supabase
      .from('wishlists')
      .insert({ customer_id: customerId, product_id: productId, store_id: storeId })
      .select()
      .single();

    if (error) {
      toast({ title: 'Error', description: 'Failed to add to wishlist', variant: 'destructive' });
    } else if (data) {
      setWishlistItems(prev => [...prev, data]);
      toast({ title: 'Added to wishlist', description: 'Product saved to your wishlist.' });
    }
    setLoading(false);
  };

  const removeFromWishlist = async (productId: string) => {
    if (isLaravelAuthEnabled()) return;
    if (!customerId) return;

    setLoading(true);
    const { error } = await supabase
      .from('wishlists')
      .delete()
      .eq('customer_id', customerId)
      .eq('product_id', productId);

    if (error) {
      toast({ title: 'Error', description: 'Failed to remove from wishlist', variant: 'destructive' });
    } else {
      setWishlistItems(prev => prev.filter(item => item.product_id !== productId));
      toast({ title: 'Removed from wishlist', description: 'Product removed from your wishlist.' });
    }
    setLoading(false);
  };

  const toggleWishlist = async (productId: string, storeId: string) => {
    if (isInWishlist(productId)) {
      await removeFromWishlist(productId);
    } else {
      await addToWishlist(productId, storeId);
    }
  };

  return (
    <WishlistContext.Provider value={{ wishlistItems, isInWishlist, addToWishlist, removeFromWishlist, toggleWishlist, loading }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
}
