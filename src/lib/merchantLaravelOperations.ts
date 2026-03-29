import { laravelApiJson } from '@/lib/laravelApi';

type Paginated<T> = {
  data: T[];
  meta: { current_page: number; last_page: number; per_page: number; total: number };
};

async function fetchAllPages<T>(pathBase: string): Promise<T[]> {
  const all: T[] = [];
  let page = 1;
  let lastPage = 1;
  const sep = pathBase.includes('?') ? '&' : '?';
  do {
    const res = await laravelApiJson<Paginated<T>>(`${pathBase}${sep}page=${page}&per_page=100`);
    all.push(...res.data);
    lastPage = res.meta.last_page;
    page++;
  } while (page <= lastPage);
  return all;
}

export type LaravelOrderRow = {
  id: string;
  order_number: string;
  status: string;
  subtotal?: number | string;
  discount_amount?: number | string;
  shipping_amount?: number | string;
  tax_amount?: number | string;
  total: number | string;
  currency?: string;
  notes?: string | null;
  shipping_address?: Record<string, unknown> | null;
  billing_address?: Record<string, unknown> | null;
  created_at: string | null;
  paid_at: string | null;
  shipped_at?: string | null;
  delivered_at?: string | null;
  canceled_at?: string | null;
  refund_status?: string | null;
  refund_amount?: number | string | null;
  refund_reason?: string | null;
  refunded_at?: string | null;
  payment_method?: string | null;
  items?: Array<{
    id?: string;
    name: string;
    quantity: number;
    unit_price: number | string;
    total?: number | string;
    sku: string | null;
  }>;
  customer_id?: string | null;
  customer?: {
    id: string;
    first_name: string | null;
    last_name: string | null;
    email: string;
    phone: string | null;
  } | null;
  status_history?: Array<{
    id: string;
    status: string;
    notes: string | null;
    created_at: string | null;
  }>;
};

export async function laravelListOrders(storeId: string): Promise<LaravelOrderRow[]> {
  return fetchAllPages<LaravelOrderRow>(`/api/v1/merchant/stores/${storeId}/orders`);
}

export async function laravelGetOrder(storeId: string, orderId: string): Promise<LaravelOrderRow> {
  const res = await laravelApiJson<{ data: LaravelOrderRow }>(
    `/api/v1/merchant/stores/${storeId}/orders/${orderId}`,
  );
  return res.data;
}

export async function laravelPatchOrder(
  storeId: string,
  orderId: string,
  body: { status: string; status_note?: string | null },
): Promise<LaravelOrderRow> {
  const res = await laravelApiJson<{ data: LaravelOrderRow }>(
    `/api/v1/merchant/stores/${storeId}/orders/${orderId}`,
    { method: 'PATCH', body: JSON.stringify(body) },
  );
  return res.data;
}

export async function laravelCreateManualOrder(
  storeId: string,
  body: {
    customer_id?: string | null;
    notes?: string | null;
    items: Array<{
      product_id: string;
      quantity: number;
      unit_price?: number;
      name?: string;
      sku?: string | null;
    }>;
  },
): Promise<LaravelOrderRow> {
  const res = await laravelApiJson<{ data: LaravelOrderRow }>(`/api/v1/merchant/stores/${storeId}/orders`, {
    method: 'POST',
    body: JSON.stringify(body),
  });
  return res.data;
}

export type LaravelCustomerRow = {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  phone?: string | null;
  notes?: string | null;
  accepts_marketing?: boolean;
  total_orders?: number;
  total_spent?: number | string;
  tags?: string[] | null;
  created_at?: string | null;
  updated_at?: string | null;
};

export async function laravelListCustomers(storeId: string): Promise<LaravelCustomerRow[]> {
  return fetchAllPages<LaravelCustomerRow>(`/api/v1/merchant/stores/${storeId}/customers`);
}

export async function laravelGetCustomer(storeId: string, customerId: string): Promise<LaravelCustomerRow> {
  const res = await laravelApiJson<{ data: LaravelCustomerRow }>(
    `/api/v1/merchant/stores/${storeId}/customers/${customerId}`,
  );
  return res.data;
}

export async function laravelPatchStore(
  storeId: string,
  body: Record<string, unknown>,
): Promise<unknown> {
  return laravelApiJson(`/api/v1/merchant/stores/${storeId}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export type LaravelDiscountRow = {
  id: string;
  code: string;
  type?: string;
  value?: number | string;
  is_active?: boolean;
  [key: string]: unknown;
};

export async function laravelListDiscounts(storeId: string): Promise<LaravelDiscountRow[]> {
  return fetchAllPages<LaravelDiscountRow>(`/api/v1/merchant/stores/${storeId}/discounts`);
}

export async function laravelCreateDiscount(
  storeId: string,
  body: Record<string, unknown>,
): Promise<LaravelDiscountRow> {
  const res = await laravelApiJson<{ data: LaravelDiscountRow }>(
    `/api/v1/merchant/stores/${storeId}/discounts`,
    { method: 'POST', body: JSON.stringify(body) },
  );
  return res.data;
}

export async function laravelUpdateDiscount(
  storeId: string,
  discountId: string,
  body: Record<string, unknown>,
): Promise<LaravelDiscountRow> {
  const res = await laravelApiJson<{ data: LaravelDiscountRow }>(
    `/api/v1/merchant/stores/${storeId}/discounts/${discountId}`,
    { method: 'PATCH', body: JSON.stringify(body) },
  );
  return res.data;
}

export async function laravelDeleteDiscount(storeId: string, discountId: string): Promise<void> {
  await laravelApiJson(`/api/v1/merchant/stores/${storeId}/discounts/${discountId}`, { method: 'DELETE' });
}

export type LaravelShippingMethodRow = {
  id: string;
  name: string;
  price: number | string;
  is_active?: boolean;
  [key: string]: unknown;
};

export async function laravelListShippingMethods(storeId: string): Promise<LaravelShippingMethodRow[]> {
  return fetchAllPages<LaravelShippingMethodRow>(`/api/v1/merchant/stores/${storeId}/shipping-methods`);
}

export async function laravelCreateShippingMethod(
  storeId: string,
  body: Record<string, unknown>,
): Promise<LaravelShippingMethodRow> {
  const res = await laravelApiJson<{ data: LaravelShippingMethodRow }>(
    `/api/v1/merchant/stores/${storeId}/shipping-methods`,
    { method: 'POST', body: JSON.stringify(body) },
  );
  return res.data;
}

export async function laravelUpdateShippingMethod(
  storeId: string,
  methodId: string,
  body: Record<string, unknown>,
): Promise<LaravelShippingMethodRow> {
  const res = await laravelApiJson<{ data: LaravelShippingMethodRow }>(
    `/api/v1/merchant/stores/${storeId}/shipping-methods/${methodId}`,
    { method: 'PATCH', body: JSON.stringify(body) },
  );
  return res.data;
}

export async function laravelDeleteShippingMethod(storeId: string, methodId: string): Promise<void> {
  await laravelApiJson(`/api/v1/merchant/stores/${storeId}/shipping-methods/${methodId}`, {
    method: 'DELETE',
  });
}
