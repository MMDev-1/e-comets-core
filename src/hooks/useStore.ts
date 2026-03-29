import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { isLaravelAuthEnabled, laravelApiJson } from '@/lib/laravelApi';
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

type LaravelStoreApi = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  theme: string | null;
  logo_url: string | null;
  banner_url: string | null;
  primary_color: string | null;
  is_active: boolean;
  subscription_status: string | null;
  subscription_plan: string | null;
  trial_ends_at: string | null;
  settings: Record<string, unknown> | null;
  subdomain?: string | null;
  custom_domain?: string | null;
  domain_verified?: boolean;
  created_at: string | null;
  updated_at: string | null;
};

function mapLaravelStore(s: LaravelStoreApi): Store {
  return {
    id: s.id,
    name: s.name,
    slug: s.slug,
    description: s.description,
    theme: (s.theme as StoreTheme) || 'fashion',
    logo_url: s.logo_url,
    banner_url: s.banner_url,
    primary_color: s.primary_color,
    is_active: s.is_active,
    subscription_status: (s.subscription_status as Store['subscription_status']) || 'trial',
    subscription_plan: (s.subscription_plan as SubscriptionPlan) || 'starter',
    trial_ends_at: s.trial_ends_at,
    settings: (s.settings as Record<string, unknown>) || {},
    created_at: s.created_at ?? new Date().toISOString(),
    updated_at: s.updated_at ?? s.created_at ?? new Date().toISOString(),
    subdomain: s.subdomain,
    custom_domain: s.custom_domain,
    domain_verified: s.domain_verified,
  };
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

      if (isLaravelAuthEnabled()) {
        try {
          const res = await laravelApiJson<{ data: LaravelStoreApi[] }>('/api/v1/merchant/stores');
          const list = (res.data ?? []).map(mapLaravelStore);
          setStores(list);
          if (list.length > 0) {
            setStore(list[0]);
          }
          setProductCount(0);
        } catch (e) {
          console.error('Failed to load stores from Laravel', e);
        }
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
    if (isLaravelAuthEnabled()) {
      return;
    }
    const { count } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true })
      .eq('store_id', store.id);
    setProductCount(count || 0);
  };

  const refetchStore = async () => {
    if (!user || !store) return;
    if (isLaravelAuthEnabled()) {
      try {
        const res = await laravelApiJson<{ data: LaravelStoreApi }>(`/api/v1/merchant/stores/${store.id}`);
        const updated = mapLaravelStore(res.data);
        setStore(updated);
        setStores((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
      } catch (e) {
        console.error('Failed to refresh store from Laravel', e);
      }
      return;
    }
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
