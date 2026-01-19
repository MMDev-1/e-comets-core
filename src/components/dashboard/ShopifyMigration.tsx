import { useState, useRef, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useStore } from '@/hooks/useStore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { 
  ArrowLeft, Upload, FileSpreadsheet, Loader2, CheckCircle2, 
  AlertCircle, Download, Package, FolderTree,
  Image as ImageIcon, Pause, Play, RefreshCw, History, Trash2, RotateCcw
} from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ScrollArea } from '@/components/ui/scroll-area';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { cn } from '@/lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface ShopifyMigrationProps {
  onBack: () => void;
}

interface ShopifyProduct {
  handle: string;
  title: string;
  body_html: string;
  vendor: string;
  product_category: string;
  product_type: string;
  tags: string;
  published: string;
  status: string;
  option1_name: string;
  option1_value: string;
  option2_name: string;
  option2_value: string;
  option3_name: string;
  option3_value: string;
  variant_sku: string;
  variant_grams: string;
  variant_price: string;
  variant_compare_at_price: string;
  variant_inventory_qty: string;
  variant_weight: string;
  variant_weight_unit: string;
  cost_per_item: string;
  image_src: string;
  image_position: string;
  image_alt_text: string;
  seo_title: string;
  seo_description: string;
  variant_image: string;
  variant_barcode: string;
  [key: string]: string;
}

interface ParsedProduct {
  handle: string;
  name: string;
  description: string;
  shortDescription: string;
  tags: string[];
  category: string;
  categoryPath: string[];
  vendor: string;
  isActive: boolean;
  metaTitle: string;
  metaDescription: string;
  images: string[];
  variants: ParsedVariant[];
  costPrice: number | null;
}

interface ParsedVariant {
  name: string;
  sku: string;
  price: number;
  compareAtPrice: number | null;
  quantity: number;
  weight: number | null;
  weightUnit: string;
  costPrice: number | null;
  barcode: string;
  options: Record<string, string>;
  images: string[];
}

interface ImportStats {
  products: number;
  variants: number;
  categories: number;
  images: number;
  skipped: number;
  updated: number;
  invalidRows: number;
  errors: string[];
}

type DuplicateMode = 'skip' | 'update';

interface ImportHistoryRecord {
  id: string;
  started_at: string;
  completed_at: string | null;
  status: string;
  total_products: number;
  imported: number;
  updated: number;
  skipped: number;
  failed: number;
  invalid_rows: number;
  product_ids: string[];
  file_name: string | null;
  options: any;
}

// Shopify CSV column mapping (2025+ format with all variations)
const SHOPIFY_COLUMNS: Record<string, string[]> = {
  handle: ['Handle', 'handle'],
  title: ['Title', 'title', 'Product Title'],
  body_html: ['Body (HTML)', 'Body HTML', 'body_html', 'Description'],
  vendor: ['Vendor', 'vendor'],
  product_category: ['Product Category', 'product_category', 'Google Shopping / Google Product Category'],
  product_type: ['Type', 'Product Type', 'product_type', 'Category'],
  tags: ['Tags', 'tags'],
  published: ['Published', 'published'],
  status: ['Status', 'status'],
  option1_name: ['Option1 Name', 'option1_name', 'Option 1 Name'],
  option1_value: ['Option1 Value', 'option1_value', 'Option 1 Value'],
  option2_name: ['Option2 Name', 'option2_name', 'Option 2 Name'],
  option2_value: ['Option2 Value', 'option2_value', 'Option 2 Value'],
  option3_name: ['Option3 Name', 'option3_name', 'Option 3 Name'],
  option3_value: ['Option3 Value', 'option3_value', 'Option 3 Value'],
  variant_sku: ['Variant SKU', 'SKU', 'variant_sku'],
  variant_grams: ['Variant Grams', 'variant_grams'],
  variant_price: ['Variant Price', 'Price', 'variant_price'],
  variant_compare_at_price: ['Variant Compare At Price', 'Compare At Price', 'variant_compare_at_price'],
  variant_inventory_qty: ['Variant Inventory Qty', 'Inventory', 'variant_inventory_qty', 'Variant Inventory Quantity'],
  variant_weight: ['Variant Weight', 'Weight', 'variant_weight'],
  variant_weight_unit: ['Variant Weight Unit', 'variant_weight_unit'],
  cost_per_item: ['Cost per item', 'cost_per_item', 'Cost Per Item'],
  image_src: ['Image Src', 'Image URL', 'image_src'],
  image_position: ['Image Position', 'image_position'],
  image_alt_text: ['Image Alt Text', 'image_alt_text'],
  seo_title: ['SEO Title', 'seo_title', 'Meta Title'],
  seo_description: ['SEO Description', 'seo_description', 'Meta Description'],
  variant_image: ['Variant Image', 'variant_image'],
  variant_barcode: ['Variant Barcode', 'variant_barcode'],
};

export function ShopifyMigration({ onBack }: ShopifyMigrationProps) {
  const { store } = useStore();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [step, setStep] = useState<'upload' | 'preview' | 'importing' | 'paused' | 'complete'>('upload');
  const [parsedProducts, setParsedProducts] = useState<ParsedProduct[]>([]);
  const [importProgress, setImportProgress] = useState(0);
  const [stats, setStats] = useState<ImportStats>({ products: 0, variants: 0, categories: 0, images: 0, skipped: 0, updated: 0, invalidRows: 0, errors: [] });
  const [isDragging, setIsDragging] = useState(false);
  const [options, setOptions] = useState({
    importImages: true,
    uploadToStorage: true,
    createCategories: true,
    createHierarchy: true,
    importSeo: true,
    batchSize: 10,
    duplicateMode: 'skip' as DuplicateMode,
  });
  const [existingCategories, setExistingCategories] = useState<Map<string, string>>(new Map());
  const [existingProducts, setExistingProducts] = useState<{ 
    skus: Map<string, string>; // sku -> productId
    slugs: Map<string, string>; // slug -> productId
  }>({ skus: new Map(), slugs: new Map() });
  const [currentTask, setCurrentTask] = useState<string>('');
  const [invalidRowCount, setInvalidRowCount] = useState(0);
  const [fileName, setFileName] = useState<string>('');
  
  // Pause/resume state
  const [isPaused, setIsPaused] = useState(false);
  const pauseRef = useRef(false);
  const [pausedAtIndex, setPausedAtIndex] = useState(0);
  const [productsToImportRef, setProductsToImportRef] = useState<ParsedProduct[]>([]);
  const categoryCacheRef = useRef<Map<string, string>>(new Map());
  
  // Import history state
  const [importHistory, setImportHistory] = useState<ImportHistoryRecord[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [currentImportId, setCurrentImportId] = useState<string | null>(null);
  const [importedProductIds, setImportedProductIds] = useState<string[]>([]);
  const [rollingBack, setRollingBack] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>('import');

  // Load import history
  const loadImportHistory = useCallback(async () => {
    if (!store) return;
    setLoadingHistory(true);
    try {
      const { data, error } = await supabase
        .from('import_history')
        .select('*')
        .eq('store_id', store.id)
        .order('started_at', { ascending: false })
        .limit(20);
      
      if (error) throw error;
      setImportHistory(data || []);
    } catch (error) {
      console.error('Failed to load import history:', error);
    } finally {
      setLoadingHistory(false);
    }
  }, [store]);

  // Load history on mount
  useEffect(() => {
    loadImportHistory();
  }, [loadImportHistory]);

  // Tab leave warning
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (step === 'importing' || step === 'paused') {
        e.preventDefault();
        e.returnValue = `Import in progress (${importProgress}% complete). Are you sure you want to leave?`;
        return e.returnValue;
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [step, importProgress]);

  // Parse CSV line handling quoted values
  function parseCSVLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    result.push(current.trim());
    return result;
  }

  // Validate if a row has minimum required data
  function isValidRow(row: ShopifyProduct): boolean {
    // Must have either a handle or title to be considered valid
    const hasHandle = row.handle?.trim().length > 0;
    const hasTitle = row.title?.trim().length > 0;
    const hasPrice = row.variant_price?.trim().length > 0;
    
    // A row is valid if it has handle (for new products or variants) 
    // OR if it has price (variant continuation row)
    return hasHandle || hasTitle || hasPrice;
  }

  // Parse CSV to rows with invalid row detection
  const parseCSV = useCallback((text: string): { rows: ShopifyProduct[]; invalidCount: number } => {
    const lines = text.split(/\r?\n/).filter(line => line.trim());
    if (lines.length < 2) return { rows: [], invalidCount: 0 };

    const rawHeaders = parseCSVLine(lines[0]);
    const rows: ShopifyProduct[] = [];
    let invalidCount = 0;

    const columnMap: Record<string, number> = {};
    for (const [key, possibleNames] of Object.entries(SHOPIFY_COLUMNS)) {
      const index = rawHeaders.findIndex(h => 
        possibleNames.some(name => name.toLowerCase() === h.toLowerCase().trim())
      );
      if (index !== -1) columnMap[key] = index;
    }

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      
      // Skip empty or whitespace-only lines
      if (!line.trim()) {
        invalidCount++;
        continue;
      }
      
      const values = parseCSVLine(line);
      
      // Check for corrupted rows (too few columns)
      if (values.length < 3) {
        invalidCount++;
        continue;
      }
      
      const row: ShopifyProduct = {} as ShopifyProduct;
      
      for (const [key, index] of Object.entries(columnMap)) {
        row[key] = values[index] || '';
      }
      
      // Validate the row has minimum required data
      if (!isValidRow(row)) {
        invalidCount++;
        continue;
      }
      
      rows.push(row);
    }

    return { rows, invalidCount };
  }, []);

  // Extract category from Google taxonomy path
  function extractCategory(productCategory: string, productType: string): { category: string; categoryPath: string[] } {
    // Prefer Product Category (Google taxonomy), fall back to Type
    const source = productCategory || productType || '';
    if (!source) return { category: '', categoryPath: [] };
    
    // Split by " > " for Google taxonomy paths
    const parts = source.split(' > ').map(p => p.trim()).filter(Boolean);
    
    // Use the last (most specific) category as the main category
    const category = parts[parts.length - 1] || '';
    
    return { category, categoryPath: parts };
  }

  function stripHtml(html: string): string {
    return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function generateSlug(text: string): string {
    return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }

  // Upload image from URL to storage bucket
  async function uploadImageToStorage(imageUrl: string, storeId: string, productHandle: string, index: number): Promise<string | null> {
    try {
      // Fetch image from Shopify CDN
      const response = await fetch(imageUrl);
      if (!response.ok) return null;
      
      const blob = await response.blob();
      const contentType = response.headers.get('content-type') || 'image/jpeg';
      const extension = contentType.includes('png') ? 'png' : contentType.includes('webp') ? 'webp' : 'jpg';
      
      // Generate unique filename
      const fileName = `${storeId}/${productHandle}/${Date.now()}-${index}.${extension}`;
      
      // Upload to storage
      const { data, error } = await supabase.storage
        .from('product-images')
        .upload(fileName, blob, {
          contentType,
          upsert: false,
        });
      
      if (error || !data) return null;
      
      // Get public URL
      const { data: urlData } = supabase.storage
        .from('product-images')
        .getPublicUrl(fileName);
      
      return urlData.publicUrl;
    } catch (error) {
      console.error('Failed to upload image:', imageUrl, error);
      return null;
    }
  }

  // Upload multiple images and return new URLs
  async function uploadProductImages(
    images: string[], 
    storeId: string, 
    productHandle: string,
    startIndex: number = 0
  ): Promise<string[]> {
    const uploadedUrls: string[] = [];
    
    for (let i = 0; i < images.length; i++) {
      const imageUrl = images[i];
      if (!imageUrl) continue;
      
      const newUrl = await uploadImageToStorage(imageUrl, storeId, productHandle, startIndex + i);
      if (newUrl) {
        uploadedUrls.push(newUrl);
      } else {
        // Fall back to original URL if upload fails
        uploadedUrls.push(imageUrl);
      }
    }
    
    return uploadedUrls;
  }

  // Group rows by handle into products
  const groupByHandle = useCallback((rows: ShopifyProduct[]): ParsedProduct[] => {
    const productMap = new Map<string, ParsedProduct>();

    for (const row of rows) {
      const handle = row.handle?.trim();
      if (!handle) continue;

      if (!productMap.has(handle)) {
        const { category, categoryPath } = extractCategory(row.product_category, row.product_type);
        const isActive = row.status?.toLowerCase() === 'active' || row.published?.toLowerCase() === 'true';
        
        const product: ParsedProduct = {
          handle,
          name: row.title || handle,
          description: row.body_html || '',
          shortDescription: stripHtml(row.body_html || '').slice(0, 200),
          tags: row.tags ? row.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
          category,
          categoryPath,
          vendor: row.vendor || '',
          isActive,
          metaTitle: row.seo_title || row.title || '',
          metaDescription: row.seo_description || '',
          images: [],
          variants: [],
          costPrice: row.cost_per_item ? parseFloat(row.cost_per_item) : null,
        };
        productMap.set(handle, product);
      }

      const product = productMap.get(handle)!;

      // Add product-level image
      if (row.image_src && !product.images.includes(row.image_src)) {
        product.images.push(row.image_src);
      }

      // Add variant if has variant data
      const hasVariantData = row.variant_price || row.option1_value;
      if (hasVariantData) {
        const variantOptions: Record<string, string> = {};
        if (row.option1_name && row.option1_value) variantOptions[row.option1_name] = row.option1_value;
        if (row.option2_name && row.option2_value) variantOptions[row.option2_name] = row.option2_value;
        if (row.option3_name && row.option3_value) variantOptions[row.option3_name] = row.option3_value;

        const variantName = Object.values(variantOptions).filter(Boolean).join(' / ') || 'Default';
        
        const variant: ParsedVariant = {
          name: variantName,
          sku: row.variant_sku || '',
          price: parseFloat(row.variant_price) || 0,
          compareAtPrice: row.variant_compare_at_price ? parseFloat(row.variant_compare_at_price) : null,
          quantity: parseInt(row.variant_inventory_qty) || 0,
          weight: row.variant_grams ? parseFloat(row.variant_grams) / 1000 : (row.variant_weight ? parseFloat(row.variant_weight) : null),
          weightUnit: row.variant_weight_unit || 'kg',
          costPrice: row.cost_per_item ? parseFloat(row.cost_per_item) : null,
          barcode: row.variant_barcode || '',
          options: variantOptions,
          images: row.variant_image ? [row.variant_image] : [],
        };

        const exists = product.variants.some(v => v.name === variant.name && v.sku === variant.sku);
        if (!exists) {
          product.variants.push(variant);
        }
      }
    }

    return Array.from(productMap.values());
  }, []);

  const processFile = useCallback((file: File) => {
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = async (event) => {
      const text = event.target?.result as string;
      const { rows, invalidCount } = parseCSV(text);
      
      setInvalidRowCount(invalidCount);
      
      if (rows.length === 0) {
        toast({ variant: 'destructive', title: 'Invalid CSV', description: 'Could not parse the Shopify export file' });
        return;
      }

      const products = groupByHandle(rows);
      setParsedProducts(products);

      // Load existing categories and products for duplicate detection
      if (store) {
        const [catResult, prodResult] = await Promise.all([
          supabase.from('categories').select('id, name, slug').eq('store_id', store.id),
          supabase.from('products').select('id, slug, sku').eq('store_id', store.id),
        ]);
        
        const catMap = new Map<string, string>();
        catResult.data?.forEach(cat => {
          catMap.set(cat.name.toLowerCase(), cat.id);
          catMap.set(cat.slug.toLowerCase(), cat.id);
        });
        setExistingCategories(catMap);
        
        // Build maps of existing SKUs and slugs -> productId
        const skus = new Map<string, string>();
        const slugs = new Map<string, string>();
        prodResult.data?.forEach(prod => {
          if (prod.sku) skus.set(prod.sku.toLowerCase(), prod.id);
          if (prod.slug) slugs.set(prod.slug.toLowerCase(), prod.id);
        });
        setExistingProducts({ skus, slugs });
      }

      setStep('preview');
      
      const message = invalidCount > 0 
        ? `Found ${products.length} products (${invalidCount} invalid rows skipped)`
        : `Found ${products.length} products`;
      toast({ title: 'CSV parsed!', description: message });
    };
    reader.readAsText(file);
  }, [parseCSV, groupByHandle, store, toast]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && (file.name.endsWith('.csv') || file.type === 'text/csv')) {
      processFile(file);
    } else {
      toast({ variant: 'destructive', title: 'Invalid file', description: 'Please upload a CSV file' });
    }
  };

  // Process a single product (create or update)
  // When skipCategoryCreation is true, just look up from cache (categories already created by ensureCategoriesForBatch)
  const importSingleProduct = async (
    product: ParsedProduct,
    storeId: string,
    categoryCache: Map<string, string>,
    skipCategoryCreation: boolean = false
  ): Promise<{ productCount: number; variantCount: number; categoryCount: number; imageCount: number; updatedCount: number; productId?: string; error?: string }> => {
    let categoryId: string | null = null;
    let categoryCount = 0;
    let imageCount = 0;
    let variantCount = 0;
    let updatedCount = 0;

    try {
      // Check if product already exists (for update mode)
      const slug = generateSlug(product.handle);
      const existingProductId = existingProducts.slugs.get(slug.toLowerCase()) || 
        (product.variants[0]?.sku ? existingProducts.skus.get(product.variants[0].sku.toLowerCase()) : null);
      
      const isUpdate = options.duplicateMode === 'update' && existingProductId;

      // Get category from cache (categories are pre-created by ensureCategoriesForBatch when skipCategoryCreation is true)
      if (product.category && options.createCategories) {
        if (skipCategoryCreation) {
          // Just look up from cache - categories were pre-created
          if (options.createHierarchy && product.categoryPath.length > 1) {
            const fullPathKey = product.categoryPath.map(c => c.toLowerCase()).join(' > ');
            categoryId = categoryCache.get(fullPathKey) || null;
          } else {
            categoryId = categoryCache.get(product.category.toLowerCase()) || null;
          }
        } else {
          // Legacy path: create categories inline (for backwards compatibility)
          if (options.createHierarchy && product.categoryPath.length > 1) {
            let parentId: string | null = null;
            let fullPathKey = '';
            
            for (const catName of product.categoryPath) {
              fullPathKey = fullPathKey ? `${fullPathKey} > ${catName.toLowerCase()}` : catName.toLowerCase();
              
              if (categoryCache.has(fullPathKey)) {
                parentId = categoryCache.get(fullPathKey)!;
                categoryId = parentId;
              } else {
                const catSlug = generateSlug(catName);
                let existingQuery = supabase
                  .from('categories')
                  .select('id')
                  .eq('store_id', storeId)
                  .ilike('name', catName);
                
                if (parentId === null) {
                  existingQuery = existingQuery.is('parent_id', null);
                } else {
                  existingQuery = existingQuery.eq('parent_id', parentId);
                }
                
                const { data: existingCat } = await existingQuery.maybeSingle();
                
                if (existingCat) {
                  categoryId = existingCat.id;
                  parentId = existingCat.id;
                  categoryCache.set(fullPathKey, existingCat.id);
                } else {
                  const { data: newCat, error: catError } = await supabase
                    .from('categories')
                    .insert({
                      store_id: storeId,
                      name: catName,
                      slug: catSlug + '-' + Date.now().toString(36).slice(-4),
                      parent_id: parentId,
                      is_active: true,
                    })
                    .select('id')
                    .single();

                  if (newCat && !catError) {
                    categoryId = newCat.id;
                    parentId = newCat.id;
                    categoryCache.set(fullPathKey, newCat.id);
                    categoryCount++;
                  } else if (catError?.code === '23505') {
                    let retryQuery = supabase
                      .from('categories')
                      .select('id')
                      .eq('store_id', storeId)
                      .ilike('name', catName);
                    
                    if (parentId === null) {
                      retryQuery = retryQuery.is('parent_id', null);
                    } else {
                      retryQuery = retryQuery.eq('parent_id', parentId);
                    }
                    
                    const { data: retryExisting } = await retryQuery.maybeSingle();
                    if (retryExisting) {
                      categoryId = retryExisting.id;
                      parentId = retryExisting.id;
                      categoryCache.set(fullPathKey, retryExisting.id);
                    }
                  }
                }
              }
            }
          } else {
            const catKey = product.category.toLowerCase();
            if (categoryCache.has(catKey)) {
              categoryId = categoryCache.get(catKey)!;
            } else {
              const { data: existingCat } = await supabase
                .from('categories')
                .select('id')
                .eq('store_id', storeId)
                .ilike('name', product.category)
                .is('parent_id', null)
                .maybeSingle();
              
              if (existingCat) {
                categoryId = existingCat.id;
                categoryCache.set(catKey, existingCat.id);
              } else {
                const { data: newCat, error: catError } = await supabase
                  .from('categories')
                  .insert({
                    store_id: storeId,
                    name: product.category,
                    slug: generateSlug(product.category) + '-' + Date.now().toString(36).slice(-4),
                    is_active: true,
                  })
                  .select('id')
                  .single();

                if (newCat && !catError) {
                  categoryId = newCat.id;
                  categoryCache.set(catKey, newCat.id);
                  categoryCount++;
                } else if (catError?.code === '23505') {
                  const { data: retryExisting } = await supabase
                    .from('categories')
                    .select('id')
                    .eq('store_id', storeId)
                    .ilike('name', product.category)
                    .is('parent_id', null)
                    .maybeSingle();
                  if (retryExisting) {
                    categoryId = retryExisting.id;
                    categoryCache.set(catKey, retryExisting.id);
                  }
                }
              }
            }
          }
        }
      }

      const basePrice = product.variants[0]?.price || 0;
      const baseCompare = product.variants[0]?.compareAtPrice;
      const baseWeight = product.variants[0]?.weight;
      const baseSku = product.variants[0]?.sku;
      const baseQty = product.variants.reduce((sum, v) => sum + v.quantity, 0);

      // Upload product images to storage if enabled
      let productImages = product.images;
      if (options.importImages && options.uploadToStorage && product.images.length > 0) {
        productImages = await uploadProductImages(product.images, storeId, product.handle, 0);
      }

      let productId: string;

      if (isUpdate && existingProductId) {
        // Update existing product
        const { error: updateError } = await supabase
          .from('products')
          .update({
            name: product.name,
            description: product.description || null,
            short_description: product.shortDescription || null,
            price: basePrice,
            compare_at_price: baseCompare,
            cost_price: product.costPrice,
            sku: baseSku || null,
            quantity: baseQty,
            weight: baseWeight,
            images: options.importImages ? productImages : undefined,
            tags: product.tags,
            category_id: categoryId,
            is_active: product.isActive,
            meta_title: options.importSeo ? product.metaTitle : undefined,
            meta_description: options.importSeo ? product.metaDescription : undefined,
            seo_keywords: product.tags.slice(0, 5),
          })
          .eq('id', existingProductId);

        if (updateError) {
          throw new Error(updateError.message || 'Failed to update product');
        }

        productId = existingProductId;
        updatedCount = 1;
        imageCount += productImages.length;

        // Delete existing variants for this product and recreate
        await supabase.from('product_variants').delete().eq('product_id', productId);
      } else {
        // Create new product
        const { data: newProduct, error: productError } = await supabase
          .from('products')
          .insert({
            store_id: storeId,
            name: product.name,
            slug: generateSlug(product.handle) + '-' + Date.now().toString(36),
            description: product.description || null,
            short_description: product.shortDescription || null,
            price: basePrice,
            compare_at_price: baseCompare,
            cost_price: product.costPrice,
            sku: baseSku || null,
            quantity: baseQty,
            weight: baseWeight,
            images: options.importImages ? productImages : [],
            tags: product.tags,
            category_id: categoryId,
            is_active: product.isActive,
            meta_title: options.importSeo ? product.metaTitle : null,
            meta_description: options.importSeo ? product.metaDescription : null,
            seo_keywords: product.tags.slice(0, 5),
          })
          .select('id')
          .single();

        if (productError || !newProduct) {
          throw new Error(productError?.message || 'Failed to create product');
        }

        productId = newProduct.id;
        imageCount += productImages.length;
      }

      // Create variants if more than one or has options
      if (product.variants.length > 1 || (product.variants[0] && Object.keys(product.variants[0].options).length > 0)) {
        for (const variant of product.variants) {
          let variantImages = variant.images;
          if (options.importImages && options.uploadToStorage && variant.images.length > 0) {
            variantImages = await uploadProductImages(variant.images, storeId, `${product.handle}-${variant.name.replace(/\s+/g, '-').toLowerCase()}`, 0);
          }

          const { error: variantError } = await supabase
            .from('product_variants')
            .insert({
              product_id: productId,
              name: variant.name,
              sku: variant.sku || null,
              price: variant.price !== basePrice ? variant.price : null,
              compare_at_price: variant.compareAtPrice,
              quantity: variant.quantity,
              options: variant.options,
              images: options.importImages ? variantImages : [],
              is_active: true,
            });

          if (!variantError) {
            variantCount++;
            imageCount += variantImages.length;
          }
        }
      }

      // Link to category (upsert for updates)
      if (categoryId) {
        if (isUpdate) {
          await supabase.from('product_categories').delete().eq('product_id', productId);
        }
        await supabase.from('product_categories').insert({
          product_id: productId,
          category_id: categoryId,
        });
      }

      // Return productId for tracking (only for newly created products)
      return { 
        productCount: isUpdate ? 0 : 1, 
        variantCount, 
        categoryCount, 
        imageCount, 
        updatedCount,
        productId: isUpdate ? undefined : productId 
      };
    } catch (error: any) {
      return { productCount: 0, variantCount: 0, categoryCount: 0, imageCount: 0, updatedCount: 0, error: `${product.name}: ${error.message}` };
    }
  };

  // Pre-create all categories for a batch sequentially to avoid duplicates
  const ensureCategoriesForBatch = async (
    batch: ParsedProduct[],
    storeId: string,
    categoryCache: Map<string, string>
  ): Promise<number> => {
    let categoryCount = 0;
    
    for (const product of batch) {
      if (!product.category || !options.createCategories) continue;
      
      if (options.createHierarchy && product.categoryPath.length > 1) {
        let parentId: string | null = null;
        let fullPathKey = '';
        
        for (const catName of product.categoryPath) {
          fullPathKey = fullPathKey ? `${fullPathKey} > ${catName.toLowerCase()}` : catName.toLowerCase();
          
          if (categoryCache.has(fullPathKey)) {
            parentId = categoryCache.get(fullPathKey)!;
          } else {
            const catSlug = generateSlug(catName);
            let existingQuery = supabase
              .from('categories')
              .select('id')
              .eq('store_id', storeId)
              .ilike('name', catName);
            
            if (parentId === null) {
              existingQuery = existingQuery.is('parent_id', null);
            } else {
              existingQuery = existingQuery.eq('parent_id', parentId);
            }
            
            const { data: existingCat } = await existingQuery.maybeSingle();
            
            if (existingCat) {
              parentId = existingCat.id;
              categoryCache.set(fullPathKey, existingCat.id);
            } else {
              const { data: newCat, error: catError } = await supabase
                .from('categories')
                .insert({
                  store_id: storeId,
                  name: catName,
                  slug: catSlug + '-' + Date.now().toString(36).slice(-4),
                  parent_id: parentId,
                  is_active: true,
                })
                .select('id')
                .single();

              if (newCat && !catError) {
                parentId = newCat.id;
                categoryCache.set(fullPathKey, newCat.id);
                categoryCount++;
              } else if (catError?.code === '23505') {
                let retryQuery = supabase
                  .from('categories')
                  .select('id')
                  .eq('store_id', storeId)
                  .ilike('name', catName);
                
                if (parentId === null) {
                  retryQuery = retryQuery.is('parent_id', null);
                } else {
                  retryQuery = retryQuery.eq('parent_id', parentId);
                }
                
                const { data: retryExisting } = await retryQuery.maybeSingle();
                if (retryExisting) {
                  parentId = retryExisting.id;
                  categoryCache.set(fullPathKey, retryExisting.id);
                }
              }
            }
          }
        }
      } else {
        const catKey = product.category.toLowerCase();
        if (!categoryCache.has(catKey)) {
          const { data: existingCat } = await supabase
            .from('categories')
            .select('id')
            .eq('store_id', storeId)
            .ilike('name', product.category)
            .is('parent_id', null)
            .maybeSingle();
          
          if (existingCat) {
            categoryCache.set(catKey, existingCat.id);
          } else {
            const { data: newCat, error: catError } = await supabase
              .from('categories')
              .insert({
                store_id: storeId,
                name: product.category,
                slug: generateSlug(product.category) + '-' + Date.now().toString(36).slice(-4),
                is_active: true,
              })
              .select('id')
              .single();

            if (newCat && !catError) {
              categoryCache.set(catKey, newCat.id);
              categoryCount++;
            } else if (catError?.code === '23505') {
              const { data: retryExisting } = await supabase
                .from('categories')
                .select('id')
                .eq('store_id', storeId)
                .ilike('name', product.category)
                .is('parent_id', null)
                .maybeSingle();
              if (retryExisting) {
                categoryCache.set(catKey, retryExisting.id);
              }
            }
          }
        }
      }
    }
    
    return categoryCount;
  };

  // Process a batch of products concurrently (categories already created)
  const processBatch = async (
    batch: ParsedProduct[],
    storeId: string,
    categoryCache: Map<string, string>
  ) => {
    // First, ensure all categories exist (sequentially to avoid duplicates)
    const categoryCount = await ensureCategoriesForBatch(batch, storeId, categoryCache);
    
    // Then process products concurrently (they'll just look up existing categories)
    const results = await Promise.all(
      batch.map(product => importSingleProduct(product, storeId, categoryCache, true))
    );
    
    // Add category count to first result
    if (results.length > 0) {
      results[0].categoryCount += categoryCount;
    }
    
    return results;
  };

  const startImport = async (resumeFromIndex = 0) => {
    if (!store) return;

    setStep('importing');
    setIsPaused(false);
    pauseRef.current = false;
    
    let importHistoryId = currentImportId;
    let collectedProductIds = resumeFromIndex > 0 ? [...importedProductIds] : [];
    
    if (resumeFromIndex === 0) {
      setImportProgress(0);
      setStats({ products: 0, variants: 0, categories: 0, images: 0, skipped: 0, updated: 0, invalidRows: invalidRowCount, errors: [] });
      categoryCacheRef.current = new Map(existingCategories);
      setImportedProductIds([]);
      
      // Create import history record
      const { data: historyRecord, error: historyError } = await supabase
        .from('import_history')
        .insert({
          store_id: store.id,
          status: 'in_progress',
          total_products: parsedProducts.length,
          file_name: fileName,
          options: options,
        })
        .select('id')
        .single();
      
      if (!historyError && historyRecord) {
        importHistoryId = historyRecord.id;
        setCurrentImportId(historyRecord.id);
      }
    }

    const errors: string[] = resumeFromIndex > 0 ? [...stats.errors] : [];
    let productCount = resumeFromIndex > 0 ? stats.products : 0;
    let variantCount = resumeFromIndex > 0 ? stats.variants : 0;
    let categoryCount = resumeFromIndex > 0 ? stats.categories : 0;
    let imageCount = resumeFromIndex > 0 ? stats.images : 0;
    let skippedCount = resumeFromIndex > 0 ? stats.skipped : 0;
    let updatedCount = resumeFromIndex > 0 ? stats.updated : 0;
    
    // Prepare products list (skip or update duplicates)
    let productsToImport: ParsedProduct[];
    if (resumeFromIndex > 0) {
      productsToImport = productsToImportRef;
    } else {
      productsToImport = parsedProducts.filter(product => {
        const slug = generateSlug(product.handle);
        const hasDuplicateSlug = existingProducts.slugs.has(slug.toLowerCase());
        const hasDuplicateSku = product.variants.some(v => 
          v.sku && existingProducts.skus.has(v.sku.toLowerCase())
        );
        
        if (options.duplicateMode === 'skip' && (hasDuplicateSlug || hasDuplicateSku)) {
          skippedCount++;
          return false;
        }
        return true;
      });
      setProductsToImportRef(productsToImport);
    }
    
    const batchSize = options.batchSize;
    const startBatchIndex = Math.floor(resumeFromIndex / batchSize);
    const totalBatches = Math.ceil(productsToImport.length / batchSize);

    for (let batchIndex = startBatchIndex; batchIndex < totalBatches; batchIndex++) {
      // Check for pause
      if (pauseRef.current) {
        const pauseIndex = batchIndex * batchSize;
        setPausedAtIndex(pauseIndex);
        setStep('paused');
        setCurrentTask('Import paused');
        setImportedProductIds(collectedProductIds);
        
        // Update history record with paused status
        if (importHistoryId) {
          await supabase
            .from('import_history')
            .update({
              status: 'paused',
              imported: productCount,
              updated: updatedCount,
              skipped: skippedCount,
              failed: errors.length,
              invalid_rows: invalidRowCount,
              product_ids: collectedProductIds,
            })
            .eq('id', importHistoryId);
        }
        return;
      }

      const start = batchIndex * batchSize;
      const end = Math.min(start + batchSize, productsToImport.length);
      const batch = productsToImport.slice(start, end);

      setCurrentTask(`Processing batch ${batchIndex + 1}/${totalBatches} (${batch.length} products)...`);

      const results = await processBatch(batch, store.id, categoryCacheRef.current);

      for (const result of results) {
        productCount += result.productCount;
        variantCount += result.variantCount;
        categoryCount += result.categoryCount;
        imageCount += result.imageCount;
        updatedCount += result.updatedCount;
        if (result.productId) {
          collectedProductIds.push(result.productId);
        }
        if (result.error) {
          errors.push(result.error);
        }
      }

      setImportProgress(Math.round((end / productsToImport.length) * 100));
      setStats({ products: productCount, variants: variantCount, categories: categoryCount, images: imageCount, skipped: skippedCount, updated: updatedCount, invalidRows: invalidRowCount, errors });
    }

    setCurrentTask('');
    setStep('complete');
    setImportedProductIds(collectedProductIds);
    
    // Update import history with completion
    if (importHistoryId) {
      await supabase
        .from('import_history')
        .update({
          status: 'completed',
          completed_at: new Date().toISOString(),
          imported: productCount,
          updated: updatedCount,
          skipped: skippedCount,
          failed: errors.length,
          invalid_rows: invalidRowCount,
          product_ids: collectedProductIds,
        })
        .eq('id', importHistoryId);
      
      // Refresh history list
      loadImportHistory();
    }
  };
  
  const pauseImport = () => {
    pauseRef.current = true;
    setIsPaused(true);
    setCurrentTask('Pausing after current batch...');
  };
  
  const resumeImport = () => {
    startImport(pausedAtIndex);
  };

  const downloadTemplate = () => {
    const headers = [
      'Handle', 'Title', 'Body (HTML)', 'Vendor', 'Product Category', 'Type', 'Tags', 'Published', 'Status',
      'Option1 Name', 'Option1 Value', 'Option2 Name', 'Option2 Value',
      'Variant SKU', 'Variant Price', 'Variant Compare At Price', 
      'Variant Inventory Qty', 'Variant Grams', 'Cost per item',
      'Image Src', 'Variant Image', 'SEO Title', 'SEO Description'
    ].join(',');
    
    const example1 = [
      'example-product', 'Example Product', '"<p>Product description</p>"', 'My Brand', 
      '"Apparel & Accessories > Clothing"', 'Clothing', '"tag1,tag2"', 'true', 'active',
      'Size', 'Small', 'Color', 'Red',
      'SKU-001', '29.99', '39.99', '100', '500', '15.00',
      'https://example.com/image.jpg', '', 'Example Product | My Store', 'Buy the best example product'
    ].join(',');
    
    const example2 = [
      'example-product', '', '', '', '', '', '', '', '',
      'Size', 'Large', 'Color', 'Red',
      'SKU-002', '34.99', '44.99', '50', '600', '18.00',
      '', 'https://example.com/variant.jpg', '', ''
    ].join(',');

    const csv = `${headers}\n${example1}\n${example2}`;
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'shopify_product_template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const resetAll = () => {
    setStep('upload');
    setParsedProducts([]);
    setStats({ products: 0, variants: 0, categories: 0, images: 0, skipped: 0, updated: 0, invalidRows: 0, errors: [] });
    setInvalidRowCount(0);
    setExistingProducts({ skus: new Map(), slugs: new Map() });
    setIsPaused(false);
    setPausedAtIndex(0);
    setProductsToImportRef([]);
    setCurrentImportId(null);
    setImportedProductIds([]);
    setFileName('');
  };

  // Rollback function - delete all products from an import
  const rollbackImport = async (historyRecord: ImportHistoryRecord) => {
    if (!store || historyRecord.product_ids.length === 0) {
      toast({ variant: 'destructive', title: 'Cannot rollback', description: 'No products to delete from this import' });
      return;
    }

    setRollingBack(historyRecord.id);

    try {
      // Delete products (cascades to variants, product_categories, etc.)
      const batchSize = 50;
      let deleted = 0;
      
      for (let i = 0; i < historyRecord.product_ids.length; i += batchSize) {
        const batch = historyRecord.product_ids.slice(i, i + batchSize);
        const { error } = await supabase
          .from('products')
          .delete()
          .in('id', batch);
        
        if (error) {
          throw new Error(`Failed to delete batch: ${error.message}`);
        }
        deleted += batch.length;
      }

      // Update history record to mark as rolled back
      await supabase
        .from('import_history')
        .update({
          status: 'rolled_back',
          product_ids: [],
        })
        .eq('id', historyRecord.id);

      toast({ 
        title: 'Rollback complete', 
        description: `Deleted ${deleted} products from import` 
      });

      // Refresh history
      loadImportHistory();
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Rollback failed', description: error.message });
    } finally {
      setRollingBack(null);
    }
  };

  // Export products from an import to CSV
  const exportImportToCSV = async (historyRecord: ImportHistoryRecord) => {
    if (!store || historyRecord.product_ids.length === 0) {
      toast({ variant: 'destructive', title: 'Cannot export', description: 'No products to export from this import' });
      return;
    }

    try {
      // Fetch products with their data
      const { data: products, error } = await supabase
        .from('products')
        .select(`
          id, name, slug, description, short_description, price, compare_at_price, 
          cost_price, sku, quantity, weight, tags, is_active, meta_title, meta_description,
          categories:category_id(name),
          product_variants(name, sku, price, compare_at_price, quantity, options)
        `)
        .in('id', historyRecord.product_ids);

      if (error) throw error;
      if (!products || products.length === 0) {
        toast({ variant: 'destructive', title: 'No products found', description: 'Products may have been deleted' });
        return;
      }

      // Build CSV
      const headers = [
        'Handle', 'Title', 'Description', 'Price', 'Compare At Price', 'Cost Price',
        'SKU', 'Quantity', 'Weight', 'Tags', 'Category', 'Status',
        'Variant Name', 'Variant SKU', 'Variant Price', 'Variant Quantity',
        'Meta Title', 'Meta Description'
      ];

      const rows: string[][] = [];
      
      for (const product of products) {
        const baseRow = [
          product.slug || '',
          product.name || '',
          (product.description || '').replace(/"/g, '""'),
          String(product.price || 0),
          String(product.compare_at_price || ''),
          String(product.cost_price || ''),
          product.sku || '',
          String(product.quantity || 0),
          String(product.weight || ''),
          (product.tags || []).join(', '),
          (product.categories as any)?.name || '',
          product.is_active ? 'active' : 'draft',
        ];

        const variants = product.product_variants as any[] || [];
        
        if (variants.length === 0) {
          rows.push([...baseRow, '', '', '', '', product.meta_title || '', product.meta_description || '']);
        } else {
          for (let i = 0; i < variants.length; i++) {
            const v = variants[i];
            rows.push([
              i === 0 ? baseRow[0] : '',
              i === 0 ? baseRow[1] : '',
              i === 0 ? baseRow[2] : '',
              i === 0 ? baseRow[3] : '',
              i === 0 ? baseRow[4] : '',
              i === 0 ? baseRow[5] : '',
              i === 0 ? baseRow[6] : '',
              i === 0 ? baseRow[7] : '',
              i === 0 ? baseRow[8] : '',
              i === 0 ? baseRow[9] : '',
              i === 0 ? baseRow[10] : '',
              i === 0 ? baseRow[11] : '',
              v.name || '',
              v.sku || '',
              String(v.price || ''),
              String(v.quantity || 0),
              i === 0 ? (product.meta_title || '') : '',
              i === 0 ? (product.meta_description || '') : '',
            ]);
          }
        }
      }

      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `export-${historyRecord.file_name?.replace('.csv', '') || 'products'}-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);

      toast({ title: 'Export complete', description: `Exported ${products.length} products to CSV` });
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Export failed', description: error.message });
    }
  };

  // Format date for display
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  // Get status badge variant
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge variant="default" className="bg-green-500">Completed</Badge>;
      case 'in_progress':
        return <Badge variant="default" className="bg-blue-500">In Progress</Badge>;
      case 'paused':
        return <Badge variant="secondary">Paused</Badge>;
      case 'rolled_back':
        return <Badge variant="outline">Rolled Back</Badge>;
      case 'failed':
        return <Badge variant="destructive">Failed</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button type="button" variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <h2 className="text-2xl font-bold text-foreground">Shopify Migration</h2>
          <p className="text-sm text-muted-foreground">
            Import products, variants, images, and categories from Shopify CSV export
          </p>
        </div>
      </div>

      {/* Progress Steps - only show when in import flow */}
      {step !== 'upload' && (
        <div className="flex items-center gap-2">
          {['Upload', 'Preview', 'Import', 'Complete'].map((label, idx) => {
            const stepMapping = ['upload', 'preview', step === 'paused' ? 'paused' : 'importing', 'complete'];
            const currentStepIndex = step === 'paused' ? 2 : stepMapping.indexOf(step);
            const isActive = idx === currentStepIndex;
            const isComplete = idx < currentStepIndex;
            const isPausedStep = step === 'paused' && idx === 2;
            return (
              <div key={label} className="flex items-center gap-2">
                <div className={cn(
                  'w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors',
                  isComplete && 'bg-primary text-primary-foreground',
                  isActive && !isPausedStep && 'bg-primary text-primary-foreground ring-2 ring-primary ring-offset-2',
                  isPausedStep && 'bg-amber-500 text-white ring-2 ring-amber-500 ring-offset-2',
                  !isActive && !isComplete && 'bg-muted text-muted-foreground'
                )}>
                  {isComplete ? <CheckCircle2 className="h-4 w-4" /> : isPausedStep ? <Pause className="h-4 w-4" /> : idx + 1}
                </div>
                <span className={cn('text-sm hidden sm:inline', isActive && 'font-medium')}>
                  {isPausedStep ? 'Paused' : label}
                </span>
                {idx < 3 && <div className="w-8 h-px bg-border" />}
              </div>
            );
          })}
        </div>
      )}

      {/* Tabs for Upload step - Import & History */}
      {step === 'upload' && (
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="import" className="flex items-center gap-2">
              <Upload className="h-4 w-4 text-muted-foreground" />
              Import
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center gap-2">
              <History className="h-4 w-4 text-muted-foreground" />
              History
              {importHistory.length > 0 && (
                <Badge variant="secondary" className="ml-1 h-5 px-1.5">
                  {importHistory.length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="history" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <History className="h-5 w-5" />
                  Import History
                </CardTitle>
                <CardDescription>
                  View past imports and rollback if needed
                </CardDescription>
              </CardHeader>
              <CardContent>
                {loadingHistory ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  </div>
                ) : importHistory.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <History className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>No import history yet</p>
                    <p className="text-sm">Your past imports will appear here</p>
                  </div>
                ) : (
                  <ScrollArea className="h-[400px]">
                    <div className="space-y-3">
                      {importHistory.map((record) => (
                        <div 
                          key={record.id} 
                          className="p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                {getStatusBadge(record.status)}
                                {record.file_name && (
                                  <span className="text-sm text-muted-foreground truncate">
                                    {record.file_name}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-muted-foreground mb-2">
                                {formatDate(record.started_at)}
                                {record.completed_at && ` → ${formatDate(record.completed_at)}`}
                              </p>
                              <div className="flex flex-wrap gap-3 text-sm">
                                <span><strong>{record.imported}</strong> imported</span>
                                {record.updated > 0 && <span><strong>{record.updated}</strong> updated</span>}
                                {record.skipped > 0 && <span className="text-muted-foreground"><strong>{record.skipped}</strong> skipped</span>}
                                {record.failed > 0 && <span className="text-destructive"><strong>{record.failed}</strong> failed</span>}
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              {record.product_ids.length > 0 && record.status !== 'rolled_back' && (
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  onClick={() => exportImportToCSV(record)}
                                >
                                  <Download className="h-4 w-4 mr-1" />
                                  Export
                                </Button>
                              )}
                              {record.status === 'completed' && record.product_ids.length > 0 && (
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button 
                                      variant="outline" 
                                      size="sm"
                                      disabled={rollingBack === record.id}
                                      className="text-destructive hover:text-destructive"
                                    >
                                      {rollingBack === record.id ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                      ) : (
                                        <>
                                          <RotateCcw className="h-4 w-4 mr-1" />
                                          Rollback
                                        </>
                                      )}
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>Rollback Import?</AlertDialogTitle>
                                      <AlertDialogDescription>
                                        This will permanently delete <strong>{record.product_ids.length} products</strong> that were created in this import.
                                        This action cannot be undone.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                                      <AlertDialogAction 
                                        onClick={() => rollbackImport(record)}
                                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                      >
                                        <Trash2 className="h-4 w-4 mr-2" />
                                        Delete Products
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              )}
                              {record.status === 'rolled_back' && (
                                <Badge variant="outline" className="text-muted-foreground">
                                  <RotateCcw className="h-3 w-3 mr-1" />
                                  Rolled back
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="import" className="mt-6">
        <div className="space-y-6">
          <Alert>
            <FileSpreadsheet className="h-4 w-4" />
            <AlertTitle>How to Export from Shopify</AlertTitle>
            <AlertDescription>
              Go to your Shopify Admin → <strong>Products</strong> → <strong>Export</strong> → 
              Select <strong>"All products"</strong> and <strong>"Plain CSV file"</strong> format.
            </AlertDescription>
          </Alert>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileSpreadsheet className="h-5 w-5" />
                Upload Shopify Export
              </CardTitle>
              <CardDescription>
                Upload your Shopify products CSV file to begin the migration
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  'border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all',
                  isDragging ? 'border-primary bg-primary/10' : 'border-muted-foreground/30 hover:border-primary/50'
                )}
              >
                <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-lg font-medium mb-1">Drop your Shopify CSV here</p>
                <p className="text-sm text-muted-foreground">or click to browse</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>

              <div className="flex justify-center">
                <Button type="button" variant="outline" onClick={downloadTemplate}>
                  <Download className="h-4 w-4 mr-2" />
                  Download Template
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
          </TabsContent>
        </Tabs>
      )}

      {/* Preview Step */}
      {step === 'preview' && (
        <div className="space-y-6">
          {/* Show warning for invalid rows */}
          {invalidRowCount > 0 && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Invalid Rows Detected</AlertTitle>
              <AlertDescription>
                {invalidRowCount} row{invalidRowCount !== 1 ? 's were' : ' was'} skipped due to missing or corrupted data.
              </AlertDescription>
            </Alert>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <Package className="h-8 w-8 text-primary" />
                  <div>
                    <p className="text-2xl font-bold">{parsedProducts.length}</p>
                    <p className="text-sm text-muted-foreground">Products</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <FolderTree className="h-8 w-8 text-primary" />
                  <div>
                    <p className="text-2xl font-bold">
                      {parsedProducts.reduce((sum, p) => sum + p.variants.length, 0)}
                    </p>
                    <p className="text-sm text-muted-foreground">Variants</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <FolderTree className="h-8 w-8 text-primary" />
                  <div>
                    <p className="text-2xl font-bold">
                      {new Set(parsedProducts.map(p => p.category).filter(Boolean)).size}
                    </p>
                    <p className="text-sm text-muted-foreground">Categories</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <ImageIcon className="h-8 w-8 text-primary" />
                  <div>
                    <p className="text-2xl font-bold">
                      {parsedProducts.reduce((sum, p) => sum + p.images.length + p.variants.reduce((vs, v) => vs + v.images.length, 0), 0)}
                    </p>
                    <p className="text-sm text-muted-foreground">Images</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Import Options</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <Checkbox
                    id="importImages"
                    checked={options.importImages}
                    onCheckedChange={(c) => setOptions(o => ({ ...o, importImages: !!c }))}
                  />
                  <Label htmlFor="importImages">Import images</Label>
                </div>
                <div className="flex items-center gap-3">
                  <Checkbox
                    id="uploadToStorage"
                    checked={options.uploadToStorage}
                    disabled={!options.importImages}
                    onCheckedChange={(c) => setOptions(o => ({ ...o, uploadToStorage: !!c }))}
                  />
                  <Label htmlFor="uploadToStorage" className="flex flex-col">
                    <span>Upload to storage bucket</span>
                    <span className="text-xs text-muted-foreground font-normal">
                      Host images locally instead of Shopify CDN
                    </span>
                  </Label>
                </div>
                <div className="flex items-center gap-3">
                  <Checkbox
                    id="createCategories"
                    checked={options.createCategories}
                    onCheckedChange={(c) => setOptions(o => ({ ...o, createCategories: !!c }))}
                  />
                  <Label htmlFor="createCategories">Create missing categories</Label>
                </div>
                <div className="flex items-center gap-3">
                  <Checkbox
                    id="createHierarchy"
                    checked={options.createHierarchy}
                    disabled={!options.createCategories}
                    onCheckedChange={(c) => setOptions(o => ({ ...o, createHierarchy: !!c }))}
                  />
                  <Label htmlFor="createHierarchy">Create category hierarchy from Google taxonomy</Label>
                </div>
                <div className="flex items-center gap-3">
                  <Checkbox
                    id="importSeo"
                    checked={options.importSeo}
                    onCheckedChange={(c) => setOptions(o => ({ ...o, importSeo: !!c }))}
                  />
                  <Label htmlFor="importSeo">Import SEO metadata</Label>
                </div>
              </div>
              
              <div className="pt-4 border-t">
                <Label className="text-sm font-medium mb-3 block">Duplicate Handling</Label>
                <RadioGroup 
                  value={options.duplicateMode} 
                  onValueChange={(v) => setOptions(o => ({ ...o, duplicateMode: v as DuplicateMode }))}
                  className="flex flex-col gap-2"
                >
                  <div className="flex items-center gap-3">
                    <RadioGroupItem value="skip" id="mode-skip" />
                    <Label htmlFor="mode-skip" className="flex flex-col cursor-pointer">
                      <span>Skip duplicates</span>
                      <span className="text-xs text-muted-foreground font-normal">
                        Skip products with existing SKU or handle
                      </span>
                    </Label>
                  </div>
                  <div className="flex items-center gap-3">
                    <RadioGroupItem value="update" id="mode-update" />
                    <Label htmlFor="mode-update" className="flex flex-col cursor-pointer">
                      <span>Update existing products</span>
                      <span className="text-xs text-muted-foreground font-normal">
                        Update product data if SKU or handle already exists
                      </span>
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              <div className="pt-4 border-t">
                <Label htmlFor="batchSize" className="text-sm font-medium">
                  Batch Size (products processed concurrently)
                </Label>
                <div className="flex items-center gap-4 mt-2">
                  <input
                    id="batchSize"
                    type="range"
                    min="1"
                    max="25"
                    value={options.batchSize}
                    onChange={(e) => setOptions(o => ({ ...o, batchSize: parseInt(e.target.value) }))}
                    className="flex-1 h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
                  />
                  <span className="w-12 text-center font-medium text-sm bg-muted px-2 py-1 rounded">
                    {options.batchSize}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Higher values = faster import but more server load. Recommended: 5-15 for large catalogs.
                </p>
              </div>
              
              {options.uploadToStorage && options.importImages && (
                <Alert>
                  <ImageIcon className="h-4 w-4" />
                  <AlertTitle>Image Upload</AlertTitle>
                  <AlertDescription>
                    Images will be downloaded from Shopify CDN and uploaded to your storage bucket. 
                    This may take longer but ensures images remain available if Shopify links expire.
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Product Preview</CardTitle>
              <CardDescription>Review products before importing</CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[300px]">
                <div className="space-y-3">
                  {parsedProducts.slice(0, 50).map((product, idx) => (
                    <div key={idx} className="flex items-center gap-4 p-3 rounded-lg bg-muted/50">
                      {product.images[0] ? (
                        <img src={product.images[0]} alt={product.name} className="w-12 h-12 rounded object-cover" />
                      ) : (
                        <div className="w-12 h-12 rounded bg-muted flex items-center justify-center">
                          <Package className="h-5 w-5 text-muted-foreground" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{product.name}</p>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <span>{product.variants.length} variant{product.variants.length !== 1 ? 's' : ''}</span>
                          {product.category && (
                            <>
                              <span>•</span>
                              <Badge variant="outline" className="text-xs">{product.category}</Badge>
                            </>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">${product.variants[0]?.price.toFixed(2) || '0.00'}</p>
                        <p className="text-sm text-muted-foreground">{product.images.length} images</p>
                      </div>
                    </div>
                  ))}
                  {parsedProducts.length > 50 && (
                    <p className="text-center text-sm text-muted-foreground py-2">
                      ... and {parsedProducts.length - 50} more products
                    </p>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          <div className="flex gap-3">
            <Button type="button" variant="outline" onClick={() => setStep('upload')}>
              Back
            </Button>
            <Button type="button" onClick={() => startImport(0)} className="flex-1">
              Start Import
            </Button>
          </div>
        </div>
      )}

      {/* Importing Step */}
      {step === 'importing' && (
        <Card>
          <CardContent className="py-12">
            <div className="text-center space-y-6">
              <Loader2 className="h-12 w-12 animate-spin mx-auto text-primary" />
              <div>
                <p className="text-lg font-medium">Importing Products...</p>
                <p className="text-sm text-muted-foreground">
                  {currentTask || 'This may take a few minutes'}
                </p>
              </div>
              <Progress value={importProgress} className="max-w-md mx-auto" />
              <p className="text-sm text-muted-foreground">{importProgress}% complete</p>
              
              <div className="flex justify-center gap-6 text-sm flex-wrap">
                <span><strong>{stats.products}</strong> products</span>
                <span><strong>{stats.variants}</strong> variants</span>
                <span><strong>{stats.categories}</strong> categories</span>
                <span><strong>{stats.images}</strong> images</span>
                {stats.skipped > 0 && <span className="text-muted-foreground"><strong>{stats.skipped}</strong> skipped</span>}
                {stats.updated > 0 && <span className="text-muted-foreground"><strong>{stats.updated}</strong> updated</span>}
              </div>
              
              <Button 
                type="button" 
                variant="outline" 
                onClick={pauseImport}
                disabled={isPaused}
                className="mt-4"
              >
                <Pause className="h-4 w-4 mr-2" />
                {isPaused ? 'Pausing...' : 'Pause Import'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Paused Step */}
      {step === 'paused' && (
        <Card>
          <CardContent className="py-12">
            <div className="text-center space-y-6">
              <div className="h-12 w-12 mx-auto rounded-full bg-amber-100 flex items-center justify-center">
                <Pause className="h-6 w-6 text-amber-600" />
              </div>
              <div>
                <p className="text-lg font-medium">Import Paused</p>
                <p className="text-sm text-muted-foreground">
                  You can safely leave this page. Resume anytime to continue.
                </p>
              </div>
              <Progress value={importProgress} className="max-w-md mx-auto" />
              <p className="text-sm text-muted-foreground">{importProgress}% complete</p>
              
              <div className="flex justify-center gap-6 text-sm flex-wrap">
                <span><strong>{stats.products}</strong> products</span>
                <span><strong>{stats.variants}</strong> variants</span>
                <span><strong>{stats.categories}</strong> categories</span>
                <span><strong>{stats.images}</strong> images</span>
                {stats.skipped > 0 && <span className="text-muted-foreground"><strong>{stats.skipped}</strong> skipped</span>}
                {stats.updated > 0 && <span className="text-muted-foreground"><strong>{stats.updated}</strong> updated</span>}
              </div>
              
              <div className="flex gap-3 justify-center mt-4">
                <Button type="button" variant="outline" onClick={resetAll}>
                  Cancel Import
                </Button>
                <Button type="button" onClick={resumeImport}>
                  <Play className="h-4 w-4 mr-2" />
                  Resume Import
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Complete Step */}
      {step === 'complete' && (
        <div className="space-y-6">
          <Card>
            <CardContent className="py-12">
              <div className="text-center space-y-4">
                <CheckCircle2 className="h-16 w-16 mx-auto text-green-500" />
                <h3 className="text-2xl font-bold">Migration Complete!</h3>
                <p className="text-muted-foreground">
                  Your Shopify products have been imported successfully
                  {(stats.skipped > 0 || stats.updated > 0 || stats.invalidRows > 0) && (
                    <span className="block mt-1 text-sm">
                      ({stats.skipped > 0 && `${stats.skipped} duplicate${stats.skipped !== 1 ? 's' : ''} skipped`}
                      {stats.skipped > 0 && stats.updated > 0 && ', '}
                      {stats.updated > 0 && `${stats.updated} product${stats.updated !== 1 ? 's' : ''} updated`}
                      {(stats.skipped > 0 || stats.updated > 0) && stats.invalidRows > 0 && ', '}
                      {stats.invalidRows > 0 && `${stats.invalidRows} invalid row${stats.invalidRows !== 1 ? 's' : ''}`})
                    </span>
                  )}
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-6 text-center">
                <p className="text-3xl font-bold text-primary">{stats.products}</p>
                <p className="text-sm text-muted-foreground">Products</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6 text-center">
                <p className="text-3xl font-bold text-primary">{stats.variants}</p>
                <p className="text-sm text-muted-foreground">Variants</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6 text-center">
                <p className="text-3xl font-bold text-primary">{stats.categories}</p>
                <p className="text-sm text-muted-foreground">Categories</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6 text-center">
                <p className="text-3xl font-bold text-primary">{stats.images}</p>
                <p className="text-sm text-muted-foreground">Images</p>
              </CardContent>
            </Card>
          </div>

          {stats.errors.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-destructive">
                  <AlertCircle className="h-5 w-5" />
                  Import Errors ({stats.errors.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-40">
                  <ul className="space-y-1 text-sm">
                    {stats.errors.map((error, idx) => (
                      <li key={idx} className="text-muted-foreground">• {error}</li>
                    ))}
                  </ul>
                </ScrollArea>
              </CardContent>
            </Card>
          )}

          <div className="flex gap-3">
            <Button type="button" variant="outline" onClick={onBack}>
              Back to Products
            </Button>
            <Button type="button" onClick={resetAll}>
              Import More
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
