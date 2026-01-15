import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useStore } from '@/hooks/useStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { 
  Package, AlertTriangle, Search, Loader2, Save, 
  RefreshCw, TrendingUp, TrendingDown, History,
  ArrowUp, ArrowDown, Minus, Plus, BarChart3, 
  Download, Upload, Filter, Layers, ChevronDown, ChevronRight, Box,
  Clock, FileSpreadsheet, X, Check, ArrowRightLeft, Bell, Send, Mail, Settings
} from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { format, formatDistanceToNow } from 'date-fns';

interface Product {
  id: string;
  name: string;
  sku: string | null;
  quantity: number;
  track_quantity: boolean;
  allow_backorder: boolean;
  price: number;
  is_active: boolean;
  images: any;
}

interface Variant {
  id: string;
  product_id: string;
  name: string;
  sku: string | null;
  quantity: number;
  price: number | null;
  is_active: boolean;
}

interface InventoryMovement {
  id: string;
  item_name: string;
  item_sku: string | null;
  movement_type: string;
  quantity_before: number;
  quantity_change: number;
  quantity_after: number;
  reason: string | null;
  notes: string | null;
  reference: string | null;
  created_at: string;
}

interface QuantityChange {
  id: string;
  type: 'product' | 'variant';
  name: string;
  sku: string | null;
  originalQuantity: number;
  newQuantity: number;
  reason?: string;
}

interface StockAdjustment {
  id: string;
  name: string;
  sku: string | null;
  type: 'product' | 'variant';
  currentQuantity: number;
}

interface CSVRow {
  sku: string;
  quantity: number;
  action: 'set' | 'add' | 'remove';
  matched?: boolean;
  productId?: string;
  variantId?: string;
  currentQty?: number;
  newQty?: number;
  error?: string;
}

interface AlertSettings {
  enabled: boolean;
  threshold: number;
  autoNotify: boolean;
}

const ADJUSTMENT_REASONS = [
  { value: 'received', label: 'Stock Received', icon: ArrowDown, color: 'text-emerald-600' },
  { value: 'sold', label: 'Sold', icon: ArrowUp, color: 'text-blue-600' },
  { value: 'returned', label: 'Customer Return', icon: RefreshCw, color: 'text-purple-600' },
  { value: 'damaged', label: 'Damaged/Lost', icon: Minus, color: 'text-red-600' },
  { value: 'correction', label: 'Inventory Correction', icon: BarChart3, color: 'text-amber-600' },
  { value: 'import', label: 'CSV Import', icon: FileSpreadsheet, color: 'text-cyan-600' },
  { value: 'other', label: 'Other', icon: History, color: 'text-muted-foreground' },
];

const getReasonInfo = (type: string) => ADJUSTMENT_REASONS.find(r => r.value === type) || ADJUSTMENT_REASONS[6];

export function InventoryManagement() {
  const { store } = useStore();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [products, setProducts] = useState<Product[]>([]);
  const [variants, setVariants] = useState<Variant[]>([]);
  const [movements, setMovements] = useState<InventoryMovement[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [stockFilter, setStockFilter] = useState<'all' | 'low' | 'out' | 'in'>('all');
  const [quantityChanges, setQuantityChanges] = useState<Map<string, QuantityChange>>(new Map());
  const [lowStockThreshold, setLowStockThreshold] = useState(10);
  const [expandedProducts, setExpandedProducts] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState('inventory');
  
  // Adjustment dialog state
  const [adjustmentDialogOpen, setAdjustmentDialogOpen] = useState(false);
  const [adjustmentItem, setAdjustmentItem] = useState<StockAdjustment | null>(null);
  const [adjustmentType, setAdjustmentType] = useState<'add' | 'remove' | 'set'>('add');
  const [adjustmentAmount, setAdjustmentAmount] = useState('');
  const [adjustmentReason, setAdjustmentReason] = useState('received');
  const [adjustmentNote, setAdjustmentNote] = useState('');

  // CSV Import state
  const [csvDialogOpen, setCsvDialogOpen] = useState(false);
  const [csvData, setCsvData] = useState<CSVRow[]>([]);
  const [csvProcessing, setCsvProcessing] = useState(false);
  const [csvFileName, setCsvFileName] = useState('');

  // Alert settings state
  const [alertSettings, setAlertSettings] = useState<AlertSettings>({
    enabled: true,
    threshold: 5,
    autoNotify: false,
  });
  const [lowStockAlertProducts, setLowStockAlertProducts] = useState<Product[]>([]);
  const [alertsLoading, setAlertsLoading] = useState(false);
  const [sendingAlert, setSendingAlert] = useState(false);

  useEffect(() => {
    if (store) {
      fetchInventory();
      loadAlertSettings();
    }
  }, [store]);

  const loadAlertSettings = () => {
    if (store?.settings) {
      const storeSettings = store.settings as { lowStockAlerts?: AlertSettings };
      if (storeSettings.lowStockAlerts) {
        setAlertSettings({
          enabled: storeSettings.lowStockAlerts.enabled ?? true,
          threshold: storeSettings.lowStockAlerts.threshold ?? 5,
          autoNotify: storeSettings.lowStockAlerts.autoNotify ?? false,
        });
      }
    }
  };

  const fetchLowStockAlertProducts = async () => {
    if (!store) return;
    setAlertsLoading(true);

    const { data, error } = await supabase
      .from('products')
      .select('id, name, sku, quantity, images, track_quantity, allow_backorder, price, is_active')
      .eq('store_id', store.id)
      .eq('is_active', true)
      .eq('track_quantity', true)
      .lte('quantity', alertSettings.threshold)
      .order('quantity', { ascending: true });

    if (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } else {
      setLowStockAlertProducts(data || []);
    }
    setAlertsLoading(false);
  };

  const handleSaveAlertSettings = async () => {
    if (!store) return;

    const currentSettings = (store.settings || {}) as Record<string, unknown>;
    const updatedSettings = {
      ...currentSettings,
      lowStockAlerts: {
        enabled: alertSettings.enabled,
        threshold: alertSettings.threshold,
        autoNotify: alertSettings.autoNotify,
      },
    };

    const { error } = await supabase
      .from('stores')
      .update({ settings: updatedSettings })
      .eq('id', store.id);

    if (error) {
      toast({ variant: 'destructive', title: 'Error saving settings', description: error.message });
    } else {
      toast({ title: 'Alert settings saved' });
      fetchLowStockAlertProducts();
    }
  };

  const handleSendAlertEmail = async () => {
    if (!store) return;
    setSendingAlert(true);

    try {
      const { data, error } = await supabase.functions.invoke('check-low-stock', {
        body: { store_id: store.id, threshold: alertSettings.threshold }
      });

      if (error) throw error;

      if (data.emailResults?.some((r: { success: boolean }) => r.success)) {
        toast({ title: 'Low stock alert sent', description: 'Email notification sent successfully' });
      } else if (data.products?.length === 0) {
        toast({ title: 'No alerts needed', description: 'All products are well stocked!' });
      } else {
        toast({ title: 'Alert check complete', description: `Found ${data.products?.length || 0} low stock products` });
      }
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    }
    setSendingAlert(false);
  };

  useEffect(() => {
    if (store && activeTab === 'alerts') {
      fetchLowStockAlertProducts();
    }
  }, [activeTab, store, alertSettings.threshold]);

  async function fetchInventory() {
    if (!store) return;
    setLoading(true);

    const [productsRes, variantsRes, movementsRes] = await Promise.all([
      supabase
        .from('products')
        .select('id, name, sku, quantity, track_quantity, allow_backorder, price, is_active, images')
        .eq('store_id', store.id)
        .order('name'),
      supabase
        .from('product_variants')
        .select('id, product_id, name, sku, quantity, price, is_active')
        .order('name'),
      supabase
        .from('inventory_movements')
        .select('*')
        .eq('store_id', store.id)
        .order('created_at', { ascending: false })
        .limit(100)
    ]);

    if (productsRes.error) {
      toast({ variant: 'destructive', title: 'Error', description: productsRes.error.message });
    } else {
      setProducts(productsRes.data || []);
    }

    if (variantsRes.data && productsRes.data) {
      const storeProductIds = new Set(productsRes.data.map(p => p.id));
      setVariants(variantsRes.data.filter(v => storeProductIds.has(v.product_id)));
    }

    if (movementsRes.data) {
      setMovements(movementsRes.data as InventoryMovement[]);
    }

    setLoading(false);
  }

  const getProductVariants = (productId: string) => variants.filter(v => v.product_id === productId);
  const hasVariants = (productId: string) => getProductVariants(productId).length > 0;

  const getTotalStock = () => {
    const productStock = products.reduce((sum, p) => sum + p.quantity, 0);
    const variantStock = variants.reduce((sum, v) => sum + v.quantity, 0);
    return productStock + variantStock;
  };

  const getStockValue = () => {
    const productValue = products.reduce((sum, p) => sum + (p.quantity * p.price), 0);
    const variantValue = variants.reduce((sum, v) => {
      const product = products.find(p => p.id === v.product_id);
      const price = v.price ?? product?.price ?? 0;
      return sum + (v.quantity * price);
    }, 0);
    return productValue + variantValue;
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const productVariants = getProductVariants(p.id);
    const totalQty = hasVariants(p.id) 
      ? productVariants.reduce((sum, v) => sum + v.quantity, 0)
      : p.quantity;
    
    if (stockFilter === 'low') {
      return matchesSearch && totalQty > 0 && totalQty <= lowStockThreshold;
    } else if (stockFilter === 'out') {
      return matchesSearch && totalQty === 0;
    } else if (stockFilter === 'in') {
      return matchesSearch && totalQty > lowStockThreshold;
    }
    return matchesSearch;
  });

  const lowStockCount = products.filter(p => {
    const productVariants = getProductVariants(p.id);
    const totalQty = hasVariants(p.id) 
      ? productVariants.reduce((sum, v) => sum + v.quantity, 0)
      : p.quantity;
    return totalQty > 0 && totalQty <= lowStockThreshold;
  }).length;

  const outOfStockCount = products.filter(p => {
    const productVariants = getProductVariants(p.id);
    const totalQty = hasVariants(p.id) 
      ? productVariants.reduce((sum, v) => sum + v.quantity, 0)
      : p.quantity;
    return totalQty === 0;
  }).length;

  const inStockCount = products.length - lowStockCount - outOfStockCount;

  const toggleExpand = (productId: string) => {
    const newExpanded = new Set(expandedProducts);
    if (newExpanded.has(productId)) {
      newExpanded.delete(productId);
    } else {
      newExpanded.add(productId);
    }
    setExpandedProducts(newExpanded);
  };

  const openAdjustmentDialog = (item: StockAdjustment) => {
    setAdjustmentItem(item);
    setAdjustmentType('add');
    setAdjustmentAmount('');
    setAdjustmentReason('received');
    setAdjustmentNote('');
    setAdjustmentDialogOpen(true);
  };

  const applyAdjustment = () => {
    if (!adjustmentItem || !adjustmentAmount) return;
    
    const amount = parseInt(adjustmentAmount);
    if (isNaN(amount) || amount < 0) {
      toast({ variant: 'destructive', title: 'Invalid amount' });
      return;
    }

    let newQuantity: number;
    if (adjustmentType === 'add') {
      newQuantity = adjustmentItem.currentQuantity + amount;
    } else if (adjustmentType === 'remove') {
      newQuantity = Math.max(0, adjustmentItem.currentQuantity - amount);
    } else {
      newQuantity = amount;
    }

    const key = `${adjustmentItem.type}-${adjustmentItem.id}`;
    const newChanges = new Map(quantityChanges);
    newChanges.set(key, {
      id: adjustmentItem.id,
      type: adjustmentItem.type,
      name: adjustmentItem.name,
      sku: adjustmentItem.sku,
      originalQuantity: adjustmentItem.currentQuantity,
      newQuantity,
      reason: adjustmentReason,
    });
    setQuantityChanges(newChanges);

    if (adjustmentItem.type === 'product') {
      setProducts(products.map(p => 
        p.id === adjustmentItem.id ? { ...p, quantity: newQuantity } : p
      ));
    } else {
      setVariants(variants.map(v => 
        v.id === adjustmentItem.id ? { ...v, quantity: newQuantity } : v
      ));
    }

    setAdjustmentDialogOpen(false);
    toast({ 
      title: 'Quantity updated', 
      description: `${adjustmentItem.name}: ${adjustmentItem.currentQuantity} → ${newQuantity}` 
    });
  };

  const handleQuickQuantityChange = (id: string, type: 'product' | 'variant', newQuantity: number, name: string, sku: string | null) => {
    const originalQuantity = type === 'product' 
      ? (products.find(p => p.id === id)?.quantity ?? 0)
      : (variants.find(v => v.id === id)?.quantity ?? 0);

    const key = `${type}-${id}`;
    const newChanges = new Map(quantityChanges);
    
    if (newQuantity === originalQuantity) {
      newChanges.delete(key);
    } else {
      newChanges.set(key, {
        id,
        type,
        name,
        sku,
        originalQuantity,
        newQuantity,
      });
    }
    setQuantityChanges(newChanges);

    if (type === 'product') {
      setProducts(products.map(p => 
        p.id === id ? { ...p, quantity: newQuantity } : p
      ));
    } else {
      setVariants(variants.map(v => 
        v.id === id ? { ...v, quantity: newQuantity } : v
      ));
    }
  };

  const logMovement = async (change: QuantityChange) => {
    if (!store) return;
    
    const quantityChange = change.newQuantity - change.originalQuantity;
    
    await supabase.from('inventory_movements').insert({
      store_id: store.id,
      product_id: change.type === 'product' ? change.id : null,
      variant_id: change.type === 'variant' ? change.id : null,
      item_name: change.name,
      item_sku: change.sku,
      movement_type: change.reason || 'correction',
      quantity_before: change.originalQuantity,
      quantity_change: quantityChange,
      quantity_after: change.newQuantity,
      reason: getReasonInfo(change.reason || 'correction').label,
    });
  };

  const saveChanges = async () => {
    if (quantityChanges.size === 0) {
      toast({ title: 'No changes to save' });
      return;
    }

    setSaving(true);
    let errors = 0;
    let success = 0;

    for (const [key, change] of quantityChanges) {
      if (change.type === 'product') {
        const { error } = await supabase
          .from('products')
          .update({ quantity: change.newQuantity })
          .eq('id', change.id);
        
        if (error) errors++;
        else {
          success++;
          await logMovement(change);
        }
      } else {
        const { error } = await supabase
          .from('product_variants')
          .update({ quantity: change.newQuantity })
          .eq('id', change.id);
        
        if (error) errors++;
        else {
          success++;
          await logMovement(change);
        }
      }
    }

    if (errors > 0) {
      toast({ 
        variant: 'destructive', 
        title: 'Some updates failed', 
        description: `${success} updated, ${errors} failed` 
      });
    } else {
      toast({ 
        title: 'Inventory updated', 
        description: `${success} items updated successfully` 
      });
    }

    setQuantityChanges(new Map());
    fetchInventory();
    setSaving(false);
  };

  const discardChanges = () => {
    setQuantityChanges(new Map());
    fetchInventory();
    toast({ title: 'Changes discarded' });
  };

  // CSV Import functions
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setCsvFileName(file.name);
    const reader = new FileReader();
    
    reader.onload = (event) => {
      const text = event.target?.result as string;
      parseCSV(text);
    };
    
    reader.readAsText(file);
    setCsvDialogOpen(true);
  };

  const parseCSV = (text: string) => {
    const lines = text.split('\n').filter(line => line.trim());
    if (lines.length < 2) {
      toast({ variant: 'destructive', title: 'Invalid CSV', description: 'CSV must have a header row and at least one data row' });
      return;
    }

    const header = lines[0].toLowerCase().split(',').map(h => h.trim());
    const skuIndex = header.findIndex(h => h === 'sku');
    const qtyIndex = header.findIndex(h => h === 'quantity' || h === 'qty');
    const actionIndex = header.findIndex(h => h === 'action');

    if (skuIndex === -1 || qtyIndex === -1) {
      toast({ variant: 'destructive', title: 'Invalid CSV', description: 'CSV must have "sku" and "quantity" columns' });
      return;
    }

    const rows: CSVRow[] = [];
    
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim());
      const sku = values[skuIndex];
      const quantity = parseInt(values[qtyIndex]);
      const action = (actionIndex !== -1 ? values[actionIndex]?.toLowerCase() : 'set') as 'set' | 'add' | 'remove';

      if (!sku || isNaN(quantity)) continue;

      // Match SKU to product or variant
      const product = products.find(p => p.sku?.toLowerCase() === sku.toLowerCase());
      const variant = variants.find(v => v.sku?.toLowerCase() === sku.toLowerCase());

      const row: CSVRow = {
        sku,
        quantity,
        action: ['set', 'add', 'remove'].includes(action) ? action : 'set',
        matched: !!(product || variant),
        productId: product?.id,
        variantId: variant?.id,
      };

      if (product) {
        row.currentQty = product.quantity;
        row.newQty = action === 'add' ? product.quantity + quantity 
          : action === 'remove' ? Math.max(0, product.quantity - quantity)
          : quantity;
      } else if (variant) {
        row.currentQty = variant.quantity;
        row.newQty = action === 'add' ? variant.quantity + quantity 
          : action === 'remove' ? Math.max(0, variant.quantity - quantity)
          : quantity;
      } else {
        row.error = 'SKU not found';
      }

      rows.push(row);
    }

    setCsvData(rows);
  };

  const applyCSVImport = async () => {
    if (csvData.length === 0) return;
    
    setCsvProcessing(true);
    let success = 0;
    let errors = 0;

    const importBatchId = `import-${Date.now()}`;

    for (const row of csvData) {
      if (!row.matched || row.newQty === undefined) {
        errors++;
        continue;
      }

      if (row.productId) {
        const product = products.find(p => p.id === row.productId);
        const { error } = await supabase
          .from('products')
          .update({ quantity: row.newQty })
          .eq('id', row.productId);
        
        if (error) {
          errors++;
        } else {
          success++;
          if (store && product) {
            await supabase.from('inventory_movements').insert({
              store_id: store.id,
              product_id: row.productId,
              item_name: product.name,
              item_sku: row.sku,
              movement_type: 'import',
              quantity_before: row.currentQty || 0,
              quantity_change: (row.newQty || 0) - (row.currentQty || 0),
              quantity_after: row.newQty,
              reason: 'CSV Import',
              reference: importBatchId,
            });
          }
        }
      } else if (row.variantId) {
        const variant = variants.find(v => v.id === row.variantId);
        const product = variant ? products.find(p => p.id === variant.product_id) : null;
        const { error } = await supabase
          .from('product_variants')
          .update({ quantity: row.newQty })
          .eq('id', row.variantId);
        
        if (error) {
          errors++;
        } else {
          success++;
          if (store && variant) {
            await supabase.from('inventory_movements').insert({
              store_id: store.id,
              variant_id: row.variantId,
              item_name: `${product?.name || 'Product'} - ${variant.name}`,
              item_sku: row.sku,
              movement_type: 'import',
              quantity_before: row.currentQty || 0,
              quantity_change: (row.newQty || 0) - (row.currentQty || 0),
              quantity_after: row.newQty,
              reason: 'CSV Import',
              reference: importBatchId,
            });
          }
        }
      }
    }

    setCsvProcessing(false);
    setCsvDialogOpen(false);
    setCsvData([]);
    
    toast({
      title: 'CSV Import Complete',
      description: `${success} items updated${errors > 0 ? `, ${errors} failed` : ''}`,
      variant: errors > 0 ? 'destructive' : 'default'
    });

    fetchInventory();
  };

  const downloadTemplate = () => {
    const template = 'sku,quantity,action\nSKU-001,50,set\nSKU-002,10,add\nSKU-003,5,remove';
    const blob = new Blob([template], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'inventory-import-template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportInventory = () => {
    const rows = ['sku,name,quantity,price'];
    
    products.forEach(p => {
      const productVariants = getProductVariants(p.id);
      if (productVariants.length > 0) {
        productVariants.forEach(v => {
          rows.push(`"${v.sku || ''}","${p.name} - ${v.name}",${v.quantity},${v.price ?? p.price}`);
        });
      } else {
        rows.push(`"${p.sku || ''}","${p.name}",${p.quantity},${p.price}`);
      }
    });

    const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `inventory-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: 'Inventory exported' });
  };

  const getStockStatus = (quantity: number) => {
    if (quantity === 0) {
      return <Badge variant="destructive" className="text-xs">Out of Stock</Badge>;
    } else if (quantity <= lowStockThreshold) {
      return <Badge className="text-xs bg-amber-100 text-amber-800 hover:bg-amber-100 dark:bg-amber-900/30 dark:text-amber-400">Low Stock</Badge>;
    }
    return <Badge className="text-xs bg-emerald-100 text-emerald-800 hover:bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400">In Stock</Badge>;
  };

  const getProductImage = (product: Product) => {
    if (product.images && Array.isArray(product.images) && product.images.length > 0) {
      return product.images[0];
    }
    return null;
  };

  const getStockHealthScore = () => {
    if (products.length === 0) return 100;
    const healthyProducts = products.filter(p => {
      const productVariants = getProductVariants(p.id);
      const totalQty = hasVariants(p.id) 
        ? productVariants.reduce((sum, v) => sum + v.quantity, 0)
        : p.quantity;
      return totalQty > lowStockThreshold;
    }).length;
    return Math.round((healthyProducts / products.length) * 100);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const stockHealthScore = getStockHealthScore();
  const matchedRows = csvData.filter(r => r.matched).length;
  const unmatchedRows = csvData.filter(r => !r.matched).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Inventory Management</h2>
          <p className="text-muted-foreground">Track stock levels, manage quantities, and view movement history</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            type="file"
            ref={fileInputRef}
            accept=".csv"
            onChange={handleFileSelect}
            className="hidden"
          />
          <Button variant="outline" size="sm" onClick={downloadTemplate}>
            <FileSpreadsheet className="h-4 w-4 mr-2" />
            Template
          </Button>
          <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
            <Upload className="h-4 w-4 mr-2" />
            Import CSV
          </Button>
          <Button variant="outline" size="sm" onClick={exportInventory}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button variant="outline" size="sm" onClick={fetchInventory}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Pending Changes Bar */}
      {quantityChanges.size > 0 && (
        <Card className="border-amber-500 bg-amber-50/50 dark:bg-amber-900/10">
          <CardContent className="py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-amber-500/20">
                  <ArrowRightLeft className="h-4 w-4 text-amber-600" />
                </div>
                <div>
                  <p className="font-medium text-amber-800 dark:text-amber-200">
                    {quantityChanges.size} unsaved change{quantityChanges.size !== 1 ? 's' : ''}
                  </p>
                  <p className="text-sm text-amber-600 dark:text-amber-400">
                    Review and save your inventory adjustments
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={discardChanges}>
                  <X className="h-4 w-4 mr-1" />
                  Discard
                </Button>
                <Button size="sm" onClick={saveChanges} disabled={saving}>
                  {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
                  Save Changes
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <Card 
          className={`cursor-pointer transition-all ${stockFilter === 'all' ? 'ring-2 ring-primary shadow-lg' : 'hover:shadow-md'}`}
          onClick={() => setStockFilter('all')}
        >
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-muted">
                <Package className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold">{products.length}</p>
                <p className="text-xs text-muted-foreground">Total Products</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card 
          className={`cursor-pointer transition-all ${stockFilter === 'in' ? 'ring-2 ring-primary shadow-lg' : 'hover:shadow-md'}`}
          onClick={() => setStockFilter('in')}
        >
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-muted">
                <TrendingUp className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold">{inStockCount}</p>
                <p className="text-xs text-muted-foreground">In Stock</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card 
          className={`cursor-pointer transition-all ${stockFilter === 'low' ? 'ring-2 ring-primary shadow-lg' : 'hover:shadow-md'}`}
          onClick={() => setStockFilter('low')}
        >
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-muted">
                <AlertTriangle className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold">{lowStockCount}</p>
                <p className="text-xs text-muted-foreground">Low Stock</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card 
          className={`cursor-pointer transition-all ${stockFilter === 'out' ? 'ring-2 ring-destructive shadow-lg' : 'hover:shadow-md'}`}
          onClick={() => setStockFilter('out')}
        >
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-muted">
                <TrendingDown className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold">{outOfStockCount}</p>
                <p className="text-xs text-muted-foreground">Out of Stock</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-muted">
                <BarChart3 className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold">${getStockValue().toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">Stock Value</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Stock Health */}
      <Card>
        <CardContent className="pt-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium">Stock Health Score</span>
              <Badge variant="outline" className={`font-bold ${
                stockHealthScore >= 80 ? 'border-emerald-500 text-emerald-600' :
                stockHealthScore >= 50 ? 'border-amber-500 text-amber-600' :
                'border-destructive text-destructive'
              }`}>
                {stockHealthScore}%
              </Badge>
            </div>
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <span>Total Units: <strong className="text-foreground">{getTotalStock().toLocaleString()}</strong></span>
              <div className="flex items-center gap-2">
                <span>Low at:</span>
                <Input
                  type="number"
                  min="1"
                  value={lowStockThreshold}
                  onChange={(e) => setLowStockThreshold(parseInt(e.target.value) || 10)}
                  className="w-16 h-7 text-sm"
                />
                <span>units</span>
              </div>
            </div>
          </div>
          <Progress 
            value={stockHealthScore} 
            className={`h-2.5 ${
              stockHealthScore >= 80 ? '[&>div]:bg-emerald-500' :
              stockHealthScore >= 50 ? '[&>div]:bg-amber-500' :
              '[&>div]:bg-destructive'
            }`}
          />
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3 lg:w-auto lg:inline-grid">
          <TabsTrigger value="inventory" className="gap-2">
            <Package className="h-4 w-4 text-muted-foreground" />
            Inventory
          </TabsTrigger>
          <TabsTrigger value="history" className="gap-2">
            <History className="h-4 w-4 text-muted-foreground" />
            History
          </TabsTrigger>
          <TabsTrigger value="alerts" className="gap-2 relative">
            <Bell className="h-4 w-4 text-muted-foreground" />
            Alerts
            {lowStockAlertProducts.length > 0 && (
              <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground flex items-center justify-center">
                {lowStockAlertProducts.length > 9 ? '9+' : lowStockAlertProducts.length}
              </span>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="inventory" className="mt-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by name or SKU..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const allIds = filteredProducts.filter(p => hasVariants(p.id)).map(p => p.id);
                      setExpandedProducts(expandedProducts.size > 0 ? new Set() : new Set(allIds));
                    }}
                  >
                    <Layers className="h-4 w-4 mr-2" />
                    {expandedProducts.size > 0 ? 'Collapse All' : 'Expand All'}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="border-t">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/40">
                      <TableHead className="w-10"></TableHead>
                      <TableHead className="w-14">Image</TableHead>
                      <TableHead>Product</TableHead>
                      <TableHead>SKU</TableHead>
                      <TableHead className="text-center">Status</TableHead>
                      <TableHead className="text-center">Stock</TableHead>
                      <TableHead className="text-right">Value</TableHead>
                      <TableHead className="text-right w-28">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredProducts.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-16">
                          <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                          <p className="text-lg font-medium text-muted-foreground">No products found</p>
                          <p className="text-sm text-muted-foreground mt-1">Try adjusting your search or filter</p>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredProducts.map((product) => {
                        const productVariants = getProductVariants(product.id);
                        const hasProductVariants = productVariants.length > 0;
                        const isExpanded = expandedProducts.has(product.id);
                        const totalQuantity = hasProductVariants 
                          ? productVariants.reduce((sum, v) => sum + v.quantity, 0)
                          : product.quantity;
                        const changeKey = `product-${product.id}`;
                        const hasChange = quantityChanges.has(changeKey);
                        const productImage = getProductImage(product);

                        return (
                          <React.Fragment key={product.id}>
                            <TableRow className={`${hasChange ? 'bg-amber-50/50 dark:bg-amber-900/10' : ''} hover:bg-muted/30`}>
                              <TableCell className="p-2">
                                {hasProductVariants && (
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-7 w-7"
                                    onClick={() => toggleExpand(product.id)}
                                  >
                                    {isExpanded ? (
                                      <ChevronDown className="h-4 w-4" />
                                    ) : (
                                      <ChevronRight className="h-4 w-4" />
                                    )}
                                  </Button>
                                )}
                              </TableCell>
                              <TableCell>
                                {productImage ? (
                                  <img 
                                    src={productImage} 
                                    alt={product.name}
                                    className="h-10 w-10 rounded-lg object-cover border"
                                  />
                                ) : (
                                  <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                                    <Box className="h-5 w-5 text-muted-foreground" />
                                  </div>
                                )}
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  <div>
                                    <p className="font-medium">{product.name}</p>
                                    {hasProductVariants && (
                                      <p className="text-xs text-muted-foreground">
                                        {productVariants.length} variant{productVariants.length !== 1 ? 's' : ''}
                                      </p>
                                    )}
                                  </div>
                                  {!product.is_active && (
                                    <Badge variant="outline" className="text-xs">Inactive</Badge>
                                  )}
                                </div>
                              </TableCell>
                              <TableCell className="text-muted-foreground font-mono text-sm">
                                {product.sku || '—'}
                              </TableCell>
                              <TableCell className="text-center">
                                {getStockStatus(totalQuantity)}
                              </TableCell>
                              <TableCell className="text-center">
                                {hasProductVariants ? (
                                  <span className="text-muted-foreground font-medium">{totalQuantity}</span>
                                ) : (
                                  <div className="flex items-center justify-center gap-1">
                                    <Button
                                      variant="outline"
                                      size="icon"
                                      className="h-7 w-7"
                                      onClick={() => handleQuickQuantityChange(product.id, 'product', Math.max(0, product.quantity - 1), product.name, product.sku)}
                                    >
                                      <Minus className="h-3 w-3" />
                                    </Button>
                                    <Input
                                      type="number"
                                      min="0"
                                      value={product.quantity}
                                      onChange={(e) => handleQuickQuantityChange(product.id, 'product', parseInt(e.target.value) || 0, product.name, product.sku)}
                                      className="w-16 text-center h-7 text-sm"
                                    />
                                    <Button
                                      variant="outline"
                                      size="icon"
                                      className="h-7 w-7"
                                      onClick={() => handleQuickQuantityChange(product.id, 'product', product.quantity + 1, product.name, product.sku)}
                                    >
                                      <Plus className="h-3 w-3" />
                                    </Button>
                                  </div>
                                )}
                              </TableCell>
                              <TableCell className="text-right font-medium">
                                ${(totalQuantity * product.price).toLocaleString()}
                              </TableCell>
                              <TableCell className="text-right">
                                {!hasProductVariants && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => openAdjustmentDialog({
                                      id: product.id,
                                      name: product.name,
                                      sku: product.sku,
                                      type: 'product',
                                      currentQuantity: product.quantity
                                    })}
                                  >
                                    Adjust
                                  </Button>
                                )}
                              </TableCell>
                            </TableRow>

                            {/* Variant rows */}
                            {isExpanded && productVariants.map((variant) => {
                              const variantChangeKey = `variant-${variant.id}`;
                              const variantHasChange = quantityChanges.has(variantChangeKey);
                              const variantPrice = variant.price ?? product.price;

                              return (
                                <TableRow 
                                  key={variant.id} 
                                  className={`bg-muted/20 ${variantHasChange ? 'bg-amber-50/50 dark:bg-amber-900/10' : ''}`}
                                >
                                  <TableCell></TableCell>
                                  <TableCell>
                                    <div className="h-8 w-8 rounded bg-muted/50 flex items-center justify-center ml-2">
                                      <Layers className="h-4 w-4 text-muted-foreground" />
                                    </div>
                                  </TableCell>
                                  <TableCell>
                                    <div className="ml-4 flex items-center gap-2">
                                      <ChevronRight className="h-3 w-3 text-muted-foreground" />
                                      <span className="text-sm">{variant.name}</span>
                                      {!variant.is_active && (
                                        <Badge variant="outline" className="text-xs">Inactive</Badge>
                                      )}
                                    </div>
                                  </TableCell>
                                  <TableCell className="text-muted-foreground font-mono text-sm">
                                    {variant.sku || '—'}
                                  </TableCell>
                                  <TableCell className="text-center">
                                    {getStockStatus(variant.quantity)}
                                  </TableCell>
                                  <TableCell className="text-center">
                                    <div className="flex items-center justify-center gap-1">
                                      <Button
                                        variant="outline"
                                        size="icon"
                                        className="h-6 w-6"
                                        onClick={() => handleQuickQuantityChange(variant.id, 'variant', Math.max(0, variant.quantity - 1), `${product.name} - ${variant.name}`, variant.sku)}
                                      >
                                        <Minus className="h-3 w-3" />
                                      </Button>
                                      <Input
                                        type="number"
                                        min="0"
                                        value={variant.quantity}
                                        onChange={(e) => handleQuickQuantityChange(variant.id, 'variant', parseInt(e.target.value) || 0, `${product.name} - ${variant.name}`, variant.sku)}
                                        className="w-14 text-center h-6 text-sm"
                                      />
                                      <Button
                                        variant="outline"
                                        size="icon"
                                        className="h-6 w-6"
                                        onClick={() => handleQuickQuantityChange(variant.id, 'variant', variant.quantity + 1, `${product.name} - ${variant.name}`, variant.sku)}
                                      >
                                        <Plus className="h-3 w-3" />
                                      </Button>
                                    </div>
                                  </TableCell>
                                  <TableCell className="text-right text-sm">
                                    ${(variant.quantity * variantPrice).toLocaleString()}
                                  </TableCell>
                                  <TableCell className="text-right">
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="text-xs"
                                      onClick={() => openAdjustmentDialog({
                                        id: variant.id,
                                        name: `${product.name} - ${variant.name}`,
                                        sku: variant.sku,
                                        type: 'variant',
                                        currentQuantity: variant.quantity
                                      })}
                                    >
                                      Adjust
                                    </Button>
                                  </TableCell>
                                </TableRow>
                              );
                            })}
                          </React.Fragment>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Movement History</CardTitle>
              <CardDescription>Track all inventory changes with timestamps and reasons</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="border-t">
                {movements.length === 0 ? (
                  <div className="text-center py-16">
                    <History className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-lg font-medium text-muted-foreground">No movement history yet</p>
                    <p className="text-sm text-muted-foreground mt-1">Stock changes will appear here</p>
                  </div>
                ) : (
                  <ScrollArea className="h-[500px]">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-muted/40">
                          <TableHead>Date</TableHead>
                          <TableHead>Item</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead className="text-center">Change</TableHead>
                          <TableHead className="text-center">Before</TableHead>
                          <TableHead className="text-center">After</TableHead>
                          <TableHead>Reference</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {movements.map((movement) => {
                          const reasonInfo = getReasonInfo(movement.movement_type);
                          const ReasonIcon = reasonInfo.icon;
                          const isPositive = movement.quantity_change > 0;

                          return (
                            <TableRow key={movement.id}>
                              <TableCell>
                                <div>
                                  <p className="text-sm font-medium">
                                    {format(new Date(movement.created_at), 'MMM d, yyyy')}
                                  </p>
                                  <p className="text-xs text-muted-foreground">
                                    {format(new Date(movement.created_at), 'h:mm a')}
                                  </p>
                                </div>
                              </TableCell>
                              <TableCell>
                                <div>
                                  <p className="font-medium">{movement.item_name}</p>
                                  {movement.item_sku && (
                                    <p className="text-xs text-muted-foreground font-mono">
                                      {movement.item_sku}
                                    </p>
                                  )}
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  <ReasonIcon className={`h-4 w-4 ${reasonInfo.color}`} />
                                  <span className="text-sm">{reasonInfo.label}</span>
                                </div>
                              </TableCell>
                              <TableCell className="text-center">
                                <Badge 
                                  variant="outline" 
                                  className={isPositive 
                                    ? 'border-emerald-500 text-emerald-600' 
                                    : 'border-red-500 text-red-600'
                                  }
                                >
                                  {isPositive ? '+' : ''}{movement.quantity_change}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-center text-muted-foreground">
                                {movement.quantity_before}
                              </TableCell>
                              <TableCell className="text-center font-medium">
                                {movement.quantity_after}
                              </TableCell>
                              <TableCell className="text-muted-foreground text-sm">
                                {movement.reference || movement.notes || '—'}
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </ScrollArea>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Alerts Tab */}
        <TabsContent value="alerts" className="mt-4">
          <div className="space-y-6">
            {/* Alert Header */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
                  <Bell className="h-5 w-5 text-amber-500" />
                  Low Stock Email Alerts
                </h2>
                <p className="text-sm text-muted-foreground">Get notified when products fall below your threshold</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={fetchLowStockAlertProducts} disabled={alertsLoading}>
                  <RefreshCw className={`mr-2 h-4 w-4 ${alertsLoading ? 'animate-spin' : ''}`} />
                  Refresh
                </Button>
                <Button size="sm" onClick={handleSendAlertEmail} disabled={sendingAlert || lowStockAlertProducts.length === 0}>
                  <Send className="mr-2 h-4 w-4" />
                  {sendingAlert ? 'Sending...' : 'Send Alert Now'}
                </Button>
              </div>
            </div>

            {/* Alert Stats */}
            <div className="grid gap-4 md:grid-cols-3">
              <Card className={lowStockAlertProducts.filter(p => p.quantity === 0).length > 0 ? 'border-red-500/50 bg-red-500/5' : ''}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Out of Stock</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-red-600">
                    {lowStockAlertProducts.filter(p => p.quantity === 0).length}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Products with 0 inventory</p>
                </CardContent>
              </Card>

              <Card className={lowStockAlertProducts.filter(p => p.quantity > 0).length > 0 ? 'border-amber-500/50 bg-amber-500/5' : ''}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Low Stock</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-amber-600">
                    {lowStockAlertProducts.filter(p => p.quantity > 0).length}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Below threshold ({alertSettings.threshold})</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Alert Threshold</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{alertSettings.threshold}</div>
                  <p className="text-xs text-muted-foreground mt-1">Units or less triggers alert</p>
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              {/* Products Needing Attention */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Package className="h-4 w-4" />
                    Products Needing Attention
                  </CardTitle>
                  <CardDescription>
                    {lowStockAlertProducts.length === 0 
                      ? 'All products are well stocked!' 
                      : `${lowStockAlertProducts.length} products need restocking`}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {alertsLoading ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                    </div>
                  ) : lowStockAlertProducts.length === 0 ? (
                    <div className="text-center py-12">
                      <Package className="h-12 w-12 text-emerald-500 mx-auto mb-3" />
                      <p className="text-muted-foreground font-medium">Great! All products have sufficient stock.</p>
                      <p className="text-sm text-muted-foreground mt-1">No products below threshold of {alertSettings.threshold} units</p>
                    </div>
                  ) : (
                    <ScrollArea className="h-[350px]">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-muted/40">
                            <TableHead>Product</TableHead>
                            <TableHead>SKU</TableHead>
                            <TableHead className="text-right">Stock Level</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {lowStockAlertProducts.map((product) => {
                            const productImage = getProductImage(product);
                            return (
                              <TableRow key={product.id}>
                                <TableCell>
                                  <div className="flex items-center gap-3">
                                    {productImage ? (
                                      <img src={productImage} alt="" className="h-10 w-10 rounded object-cover" />
                                    ) : (
                                      <div className="h-10 w-10 rounded bg-muted flex items-center justify-center">
                                        <Package className="h-4 w-4 text-muted-foreground" />
                                      </div>
                                    )}
                                    <span className="font-medium">{product.name}</span>
                                  </div>
                                </TableCell>
                                <TableCell className="text-muted-foreground font-mono text-sm">
                                  {product.sku || '—'}
                                </TableCell>
                                <TableCell className="text-right">
                                  <Badge 
                                    variant={product.quantity === 0 ? 'destructive' : 'outline'} 
                                    className={product.quantity === 0 ? '' : 'border-amber-500 text-amber-600'}
                                  >
                                    {product.quantity === 0 ? 'Out of Stock' : `${product.quantity} left`}
                                  </Badge>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </ScrollArea>
                  )}
                </CardContent>
              </Card>

              {/* Alert Settings Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Settings className="h-4 w-4" />
                    Alert Settings
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label className="text-sm">Enable Alerts</Label>
                      <p className="text-xs text-muted-foreground">Show low stock warnings</p>
                    </div>
                    <Switch
                      checked={alertSettings.enabled}
                      onCheckedChange={(enabled) => setAlertSettings(s => ({ ...s, enabled }))}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm">Stock Threshold</Label>
                    <Input
                      type="number"
                      min="1"
                      max="100"
                      value={alertSettings.threshold}
                      onChange={(e) => setAlertSettings(s => ({ ...s, threshold: parseInt(e.target.value) || 5 }))}
                    />
                    <p className="text-xs text-muted-foreground">
                      Products at or below this quantity trigger alerts
                    </p>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label className="text-sm flex items-center gap-2">
                        <Mail className="h-3 w-3" />
                        Auto Email Alerts
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        Daily email notifications
                      </p>
                    </div>
                    <Switch
                      checked={alertSettings.autoNotify}
                      onCheckedChange={(autoNotify) => setAlertSettings(s => ({ ...s, autoNotify }))}
                    />
                  </div>

                  <Button className="w-full" onClick={handleSaveAlertSettings}>
                    <Save className="h-4 w-4 mr-2" />
                    Save Settings
                  </Button>

                  <div className="pt-4 border-t">
                    <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                      <Mail className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div className="text-sm">
                        <p className="font-medium">How it works</p>
                        <p className="text-muted-foreground text-xs mt-1">
                          When you click "Send Alert Now", an email will be sent to your account email with a list of all products below the threshold.
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Stock Adjustment Dialog */}
      <Dialog open={adjustmentDialogOpen} onOpenChange={setAdjustmentDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Adjust Stock</DialogTitle>
            <DialogDescription className="truncate">
              {adjustmentItem?.name}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="flex items-center justify-center gap-6 p-4 bg-muted/50 rounded-xl">
              <div className="text-center">
                <p className="text-xs text-muted-foreground mb-1">Current</p>
                <p className="text-3xl font-bold">{adjustmentItem?.currentQuantity || 0}</p>
              </div>
              <ArrowRightLeft className="h-5 w-5 text-muted-foreground" />
              <div className="text-center">
                <p className="text-xs text-muted-foreground mb-1">New</p>
                <p className="text-3xl font-bold text-primary">
                  {adjustmentType === 'add' 
                    ? (adjustmentItem?.currentQuantity || 0) + (parseInt(adjustmentAmount) || 0)
                    : adjustmentType === 'remove'
                    ? Math.max(0, (adjustmentItem?.currentQuantity || 0) - (parseInt(adjustmentAmount) || 0))
                    : parseInt(adjustmentAmount) || 0
                  }
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <Button
                variant={adjustmentType === 'add' ? 'default' : 'outline'}
                onClick={() => setAdjustmentType('add')}
                className="w-full"
              >
                <Plus className="h-4 w-4 mr-1" />
                Add
              </Button>
              <Button
                variant={adjustmentType === 'remove' ? 'default' : 'outline'}
                onClick={() => setAdjustmentType('remove')}
                className="w-full"
              >
                <Minus className="h-4 w-4 mr-1" />
                Remove
              </Button>
              <Button
                variant={adjustmentType === 'set' ? 'default' : 'outline'}
                onClick={() => setAdjustmentType('set')}
                className="w-full"
              >
                Set To
              </Button>
            </div>

            <div className="space-y-2">
              <Label>Quantity</Label>
              <Input
                type="number"
                min="0"
                value={adjustmentAmount}
                onChange={(e) => setAdjustmentAmount(e.target.value)}
                placeholder="Enter amount"
                className="text-lg h-12"
              />
            </div>

            <div className="space-y-2">
              <Label>Reason</Label>
              <Select value={adjustmentReason} onValueChange={setAdjustmentReason}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ADJUSTMENT_REASONS.filter(r => r.value !== 'import').map(reason => (
                    <SelectItem key={reason.value} value={reason.value}>
                      <div className="flex items-center gap-2">
                        <reason.icon className={`h-4 w-4 ${reason.color}`} />
                        {reason.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Note (optional)</Label>
              <Textarea
                value={adjustmentNote}
                onChange={(e) => setAdjustmentNote(e.target.value)}
                placeholder="Add a note about this adjustment..."
                rows={2}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setAdjustmentDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={applyAdjustment} disabled={!adjustmentAmount}>
              Apply Adjustment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* CSV Import Dialog */}
      <Dialog open={csvDialogOpen} onOpenChange={setCsvDialogOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5" />
              Import CSV
            </DialogTitle>
            <DialogDescription>
              {csvFileName} • {csvData.length} rows detected
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Summary */}
            <div className="grid grid-cols-3 gap-4">
              <Card>
                <CardContent className="pt-4 text-center">
                  <p className="text-2xl font-bold">{csvData.length}</p>
                  <p className="text-xs text-muted-foreground">Total Rows</p>
                </CardContent>
              </Card>
              <Card className="border-emerald-200 bg-emerald-50/50 dark:bg-emerald-900/10">
                <CardContent className="pt-4 text-center">
                  <p className="text-2xl font-bold text-emerald-600">{matchedRows}</p>
                  <p className="text-xs text-muted-foreground">Matched</p>
                </CardContent>
              </Card>
              <Card className="border-red-200 bg-red-50/50 dark:bg-red-900/10">
                <CardContent className="pt-4 text-center">
                  <p className="text-2xl font-bold text-red-600">{unmatchedRows}</p>
                  <p className="text-xs text-muted-foreground">Not Found</p>
                </CardContent>
              </Card>
            </div>

            {/* Preview Table */}
            <ScrollArea className="h-[300px] rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead>Status</TableHead>
                    <TableHead>SKU</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead className="text-center">Amount</TableHead>
                    <TableHead className="text-center">Current</TableHead>
                    <TableHead className="text-center">New</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {csvData.map((row, i) => (
                    <TableRow key={i} className={!row.matched ? 'bg-red-50/50 dark:bg-red-900/10' : ''}>
                      <TableCell>
                        {row.matched ? (
                          <Check className="h-4 w-4 text-emerald-600" />
                        ) : (
                          <X className="h-4 w-4 text-red-600" />
                        )}
                      </TableCell>
                      <TableCell className="font-mono text-sm">{row.sku}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="capitalize">{row.action}</Badge>
                      </TableCell>
                      <TableCell className="text-center">{row.quantity}</TableCell>
                      <TableCell className="text-center text-muted-foreground">
                        {row.currentQty ?? '—'}
                      </TableCell>
                      <TableCell className="text-center font-medium">
                        {row.matched ? row.newQty : '—'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>

            {unmatchedRows > 0 && (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5" />
                <p className="text-sm text-amber-800 dark:text-amber-200">
                  {unmatchedRows} SKU{unmatchedRows !== 1 ? 's' : ''} not found and will be skipped.
                  Make sure products have SKUs assigned.
                </p>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => { setCsvDialogOpen(false); setCsvData([]); }}>
              Cancel
            </Button>
            <Button 
              onClick={applyCSVImport} 
              disabled={csvProcessing || matchedRows === 0}
            >
              {csvProcessing ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Upload className="h-4 w-4 mr-2" />
              )}
              Import {matchedRows} Item{matchedRows !== 1 ? 's' : ''}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
