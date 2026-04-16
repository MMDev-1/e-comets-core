'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import type { ThemeId } from '@/themes/types';

export type SubscriptionPlan = 'starter' | 'grow' | 'business' | 'enterprise';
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
  subdomain?: string | null;
  custom_domain?: string | null;
  domain_verified?: boolean;
  redirect_to_custom_domain?: boolean;
  product_count?: number;
}

export function useStore() {
  const { user } = useAuth();
  const [store, setStore] = useState<Store | null>(null);
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [productCount, setProductCount] = useState(0);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    api.get<{ store: Store }>('/dashboard/store')
      .then(({ store }) => {
        setStore(store);
        setStores([store]);
        setProductCount(store.product_count ?? 0);
      })
      .catch(() => { /* no store yet */ })
      .finally(() => setLoading(false));
  }, [user]);

  const refreshProductCount = async () => {
    if (!store) return;
    try {
      const { store: fresh } = await api.get<{ store: Store }>('/dashboard/store');
      setProductCount(fresh.product_count ?? 0);
    } catch { /* ignore */ }
  };

  const refetchStore = async () => {
    if (!user) return;
    try {
      const { store: fresh } = await api.get<{ store: Store }>('/dashboard/store');
      setStore(fresh);
      setStores([fresh]);
      setProductCount(fresh.product_count ?? 0);
    } catch { /* ignore */ }
  };

  return { store, stores, loading, setStore, productCount, refreshProductCount, refetchStore };
}
