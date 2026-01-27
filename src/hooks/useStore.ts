import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { ThemeId } from '@/themes/types';

export type SubscriptionPlan = 'starter' | 'grow' | 'business' | 'enterprise';

// Store theme type matches ThemeId for consistency
export type StoreTheme = ThemeId;

export interface Store {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  theme: StoreTheme;
  logo_url: string | null;
  banner_url: string | null;
  primary_color: string | null;
  is_active: boolean;
  subscription_status: 'trial' | 'active' | 'past_due' | 'canceled' | 'paused';
  subscription_plan: SubscriptionPlan;
  trial_ends_at: string | null;
  settings: Record<string, unknown>;
  created_at: string;
  updated_at: string;
  // Domain-related fields
  subdomain?: string | null;
  custom_domain?: string | null;
  domain_verified?: boolean;
  redirect_to_custom_domain?: boolean;
}

export function useStore() {
  const { user } = useAuth();
  const [store, setStore] = useState<Store | null>(null);
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [productCount, setProductCount] = useState(0);

  useEffect(() => {
    async function fetchStore() {
      if (!user) {
        setLoading(false);
        return;
      }

      // Fetch all stores for the user
      const { data: storesData, error } = await supabase
        .from('stores')
        .select('*')
        .eq('owner_id', user.id);

      if (!error && storesData && storesData.length > 0) {
        const allStores = storesData.map(s => ({
          ...s,
          subscription_plan: (s as any).subscription_plan || 'starter'
        })) as Store[];
        setStores(allStores);
        setStore(allStores[0]); // Set first store as active
        
        // Fetch product count for the first store
        const { count } = await supabase
          .from('products')
          .select('*', { count: 'exact', head: true })
          .eq('store_id', allStores[0].id);
        
        setProductCount(count || 0);
      }
      setLoading(false);
    }

    fetchStore();
  }, [user]);

  const refreshProductCount = async () => {
    if (!store) return;
    const { count } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true })
      .eq('store_id', store.id);
    setProductCount(count || 0);
  };

  const refetchStore = async () => {
    if (!user || !store) return;
    const { data, error } = await supabase
      .from('stores')
      .select('*')
      .eq('id', store.id)
      .single();
    
    if (!error && data) {
      const updatedStore = {
        ...data,
        subscription_plan: (data as any).subscription_plan || 'starter'
      } as Store;
      setStore(updatedStore);
      setStores(prev => prev.map(s => s.id === updatedStore.id ? updatedStore : s));
    }
  };

  return { store, stores, loading, setStore, productCount, refreshProductCount, refetchStore };
}
