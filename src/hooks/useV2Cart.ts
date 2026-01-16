// V2 Cart Hook - Wire cart operations to Supabase/localStorage
import { useState, useEffect, useCallback, useMemo } from 'react';

export interface CartItem {
  id: string;
  productId: string;
  variantId?: string;
  name: string;
  variant?: string;
  image: string;
  price: number;
  compareAtPrice?: number;
  quantity: number;
  maxQuantity?: number;
  sku?: string;
}

interface UseV2CartReturn {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  discountAmount: number;
  shippingAmount: number;
  total: number;
  discountCode: string | null;
  addItem: (item: Omit<CartItem, 'quantity'>, quantity?: number) => void;
  updateQuantity: (id: string, quantity: number) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  applyDiscount: (code: string) => Promise<boolean>;
  removeDiscount: () => void;
  isInCart: (productId: string, variantId?: string) => boolean;
}

const CART_STORAGE_KEY = 'v2_cart';
const FREE_SHIPPING_THRESHOLD = 100;
const FLAT_SHIPPING_RATE = 9.99;

export function useV2Cart(): UseV2CartReturn {
  const [items, setItems] = useState<CartItem[]>([]);
  const [discountCode, setDiscountCode] = useState<string | null>(null);
  const [discountPercent, setDiscountPercent] = useState(0);

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(CART_STORAGE_KEY);
    if (saved) {
      try {
        const { items: savedItems, discountCode: savedCode } = JSON.parse(saved);
        setItems(savedItems || []);
        setDiscountCode(savedCode || null);
      } catch (e) {
        console.error('Failed to parse cart:', e);
      }
    }
  }, []);

  // Save to localStorage on change
  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify({ items, discountCode }));
  }, [items, discountCode]);

  const itemCount = useMemo(() => 
    items.reduce((sum, item) => sum + item.quantity, 0), 
    [items]
  );

  const subtotal = useMemo(() => 
    items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  const discountAmount = useMemo(() => 
    subtotal * (discountPercent / 100),
    [subtotal, discountPercent]
  );

  const shippingAmount = useMemo(() => 
    subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_RATE,
    [subtotal]
  );

  const total = useMemo(() => 
    subtotal - discountAmount + shippingAmount,
    [subtotal, discountAmount, shippingAmount]
  );

  const addItem = useCallback((item: Omit<CartItem, 'quantity'>, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find(
        (i) => i.productId === item.productId && i.variantId === item.variantId
      );

      if (existing) {
        return prev.map((i) =>
          i.id === existing.id
            ? { ...i, quantity: Math.min(i.quantity + quantity, i.maxQuantity || Infinity) }
            : i
        );
      }

      return [...prev, { ...item, id: `${item.productId}-${item.variantId || 'default'}-${Date.now()}`, quantity }];
    });
  }, []);

  const updateQuantity = useCallback((id: string, quantity: number) => {
    if (quantity < 1) {
      removeItem(id);
      return;
    }

    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.min(quantity, item.maxQuantity || Infinity) }
          : item
      )
    );
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setDiscountCode(null);
    setDiscountPercent(0);
  }, []);

  const applyDiscount = useCallback(async (code: string): Promise<boolean> => {
    // Mock discount validation - in production, validate against backend
    const validCodes: Record<string, number> = {
      'SAVE10': 10,
      'SAVE20': 20,
      'WELCOME15': 15,
    };

    const discount = validCodes[code.toUpperCase()];
    if (discount) {
      setDiscountCode(code.toUpperCase());
      setDiscountPercent(discount);
      return true;
    }
    return false;
  }, []);

  const removeDiscount = useCallback(() => {
    setDiscountCode(null);
    setDiscountPercent(0);
  }, []);

  const isInCart = useCallback((productId: string, variantId?: string) => {
    return items.some(
      (item) => item.productId === productId && 
        (variantId ? item.variantId === variantId : true)
    );
  }, [items]);

  return {
    items,
    itemCount,
    subtotal,
    discountAmount,
    shippingAmount,
    total,
    discountCode,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    applyDiscount,
    removeDiscount,
    isInCart,
  };
}
