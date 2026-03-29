import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useStore } from '@/hooks/useStore';
import { isLaravelAuthEnabled, formatLaravelError } from '@/lib/laravelApi';
import {
  laravelCreateProduct,
  laravelGetProduct,
  laravelListCategories,
  laravelPatchProduct,
  laravelSyncProductVariants,
  type VariantSyncInput,
} from '@/lib/merchantApi';
import { useSubscription } from '@/hooks/useSubscription';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Loader2, Upload, X, AlertTriangle } from 'lucide-react';
import { VariantEditor, ProductVariant } from './VariantEditor';
import { InfoSectionsEditor, InfoSection } from './InfoSectionsEditor';
import { UpgradePrompt } from './UpgradePrompt';
import { AIProductAssistant } from './AIProductAssistant';
import { CategoryCheckboxList } from './CategoryCheckboxList';

interface ProductFormData {
  name: string;
  description: string;
  short_description: string;
  price: string;
  compare_at_price: string;
  cost_price: string;
  sku: string;
  barcode: string;
  quantity: string;
  weight: string;
  is_active: boolean;
  is_featured: boolean;
  track_quantity: boolean;
  allow_backorder: boolean;
  meta_title: string;
  meta_description: string;
  custom_slug: string;
  tags: string;
  category_id: string;
  countdown_ends_at: string;
  countdown_text: string;
  seo_keywords: string;
}

interface Category {
  id: string;
  name: string;
  parent_id: string | null;
}

interface ProductLabel {
  id: string;
  name: string;
  color: string;
  background_color: string;
}

const initialForm: ProductFormData = {
  name: '',
  description: '',
  short_description: '',
  price: '',
  compare_at_price: '',
  cost_price: '',
  sku: '',
  barcode: '',
  quantity: '0',
  weight: '',
  is_active: true,
  is_featured: false,
  track_quantity: true,
  allow_backorder: false,
  meta_title: '',
  meta_description: '',
  custom_slug: '',
  tags: '',
  category_id: '',
  countdown_ends_at: '',
  countdown_text: '',
  seo_keywords: '',
};

export function ProductForm() {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Extract product ID from path: /dashboard/products/:id
  const pathParts = location.pathname.split('/');
  const id = pathParts[3] !== 'new' ? pathParts[3] : undefined;
  const { store, productCount, refreshProductCount } = useStore();
  const subscription = useSubscription(store);
  const { toast } = useToast();
  const [form, setForm] = useState<ProductFormData>(initialForm);
  const [images, setImages] = useState<string[]>([]);
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [infoSections, setInfoSections] = useState<InfoSection[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [availableLabels, setAvailableLabels] = useState<ProductLabel[]>([]);
  const [selectedLabels, setSelectedLabels] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(!!id);
  const initialLaravelVariantIdsRef = useRef<string[]>([]);

  const isEditing = !!id;
  const isAtProductLimit = !isEditing && !subscription.isWithinProductLimit(productCount);
  const productLimitInfo = subscription.limits.products === -1 
    ? 'Unlimited' 
    : `${productCount}/${subscription.limits.products}`;

  useEffect(() => {
    if (store) {
      fetchCategories();
      fetchLabels();
      if (id) {
        fetchProduct();
      }
    }
  }, [id, store]);

  async function fetchCategories() {
    if (!store) return;
    if (isLaravelAuthEnabled()) {
      try {
        const rows = await laravelListCategories(store.id);
        setCategories(
          rows
            .filter((c) => c.is_active)
            .map((c) => ({ id: c.id, name: c.name, parent_id: c.parent_id })),
        );
      } catch {
        setCategories([]);
      }
      return;
    }
    const { data } = await supabase
      .from('categories')
      .select('id, name, parent_id')
      .eq('store_id', store.id)
      .eq('is_active', true)
      .order('name');
    setCategories(data || []);
  }

  async function fetchLabels() {
    if (!store) return;
    if (isLaravelAuthEnabled()) {
      setAvailableLabels([]);
      return;
    }
    const { data } = await supabase
      .from('product_labels')
      .select('id, name, color, background_color')
      .eq('store_id', store.id)
      .eq('is_active', true)
      .order('name');
    setAvailableLabels(data || []);
  }

  function priceFromApi(value: number | string | null | undefined): number | null {
    if (value === null || value === undefined || value === '') {
      return null;
    }
    return typeof value === 'number' ? value : parseFloat(value);
  }

  async function fetchProduct() {
    if (!store || !id) return;

    if (isLaravelAuthEnabled()) {
      try {
        const data = await laravelGetProduct(store.id, id);
        setForm({
          name: data.name,
          description: data.description || '',
          short_description: data.short_description || '',
          price: String(priceFromApi(data.price) ?? ''),
          compare_at_price: data.compare_at_price != null ? String(priceFromApi(data.compare_at_price) ?? '') : '',
          cost_price: data.cost_price != null ? String(priceFromApi(data.cost_price) ?? '') : '',
          sku: data.sku || '',
          barcode: data.barcode || '',
          quantity: String(data.quantity ?? 0),
          weight: data.weight != null ? String(priceFromApi(data.weight) ?? '') : '',
          is_active: data.is_active,
          is_featured: data.is_featured,
          track_quantity: data.track_quantity ?? true,
          allow_backorder: data.allow_backorder ?? false,
          meta_title: data.meta_title || '',
          meta_description: data.meta_description || '',
          custom_slug: data.slug || '',
          tags: (data.tags as string[] | null)?.join(', ') || '',
          category_id: data.category_id || '',
          countdown_ends_at: data.countdown_ends_at ? data.countdown_ends_at.split('T')[0] : '',
          countdown_text: data.countdown_text || '',
          seo_keywords: (data.seo_keywords as string[] | null)?.join(', ') || '',
        });
        setImages(Array.isArray(data.images) ? (data.images as string[]) : []);
        setInfoSections((data.info_sections as unknown as InfoSection[]) || []);
        const catIds =
          data.all_category_ids && data.all_category_ids.length > 0
            ? data.all_category_ids
            : data.category_id
              ? [data.category_id]
              : [];
        setSelectedCategories(catIds);
        setSelectedLabels([]);
        if (data.variants && data.variants.length > 0) {
          setVariants(
            data.variants.map((v) => ({
              id: v.id,
              name: v.name,
              sku: v.sku || '',
              price: priceFromApi(v.price as number | string | null),
              compare_at_price: priceFromApi(v.compare_at_price as number | string | null),
              quantity: v.quantity,
              is_active: v.is_active,
              options: (v.options as Record<string, string>) || {},
              images: (v.images as string[]) || [],
            })),
          );
          initialLaravelVariantIdsRef.current = data.variants.map((v) => v.id);
        } else {
          setVariants([]);
          initialLaravelVariantIdsRef.current = [];
        }
        setLoading(false);
      } catch (e) {
        toast({
          variant: 'destructive',
          title: 'Product not found',
          description: formatLaravelError(e),
        });
        navigate('/dashboard/products');
      }
      return;
    }

    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .eq('store_id', store.id)
      .maybeSingle();

    if (error || !data) {
      toast({ variant: 'destructive', title: 'Product not found' });
      navigate('/dashboard/products');
      return;
    }

    setForm({
      name: data.name,
      description: data.description || '',
      short_description: data.short_description || '',
      price: data.price.toString(),
      compare_at_price: data.compare_at_price?.toString() || '',
      cost_price: data.cost_price?.toString() || '',
      sku: data.sku || '',
      barcode: data.barcode || '',
      quantity: data.quantity.toString(),
      weight: data.weight?.toString() || '',
      is_active: data.is_active,
      is_featured: data.is_featured,
      track_quantity: data.track_quantity,
      allow_backorder: data.allow_backorder,
      meta_title: data.meta_title || '',
      meta_description: data.meta_description || '',
      custom_slug: data.slug || '',
      tags: (data.tags as string[] | null)?.join(', ') || '',
      category_id: data.category_id || '',
      countdown_ends_at: data.countdown_ends_at ? data.countdown_ends_at.split('T')[0] : '',
      countdown_text: data.countdown_text || '',
      seo_keywords: (data.seo_keywords as string[] | null)?.join(', ') || '',
    });
    setImages((data.images as string[]) || []);
    setInfoSections((data.info_sections as unknown as InfoSection[]) || []);
    
    // Fetch product categories (multi-category)
    const { data: productCats } = await supabase
      .from('product_categories')
      .select('category_id')
      .eq('product_id', id);
    if (productCats) {
      setSelectedCategories(productCats.map(pc => pc.category_id));
    }

    // Fetch product labels
    const { data: productLabels } = await supabase
      .from('product_label_assignments')
      .select('label_id')
      .eq('product_id', id);
    if (productLabels) {
      setSelectedLabels(productLabels.map(pl => pl.label_id));
    }
    
    // Fetch variants
    const { data: variantsData } = await supabase
      .from('product_variants')
      .select('*')
      .eq('product_id', id)
      .order('created_at');
    if (variantsData) {
      setVariants(variantsData.map(v => ({
        id: v.id,
        name: v.name,
        sku: v.sku || '',
        price: v.price,
        compare_at_price: v.compare_at_price,
        quantity: v.quantity,
        is_active: v.is_active,
        options: (v.options as Record<string, string>) || {},
        images: (v.images as string[]) || [],
      })));
    }

    initialLaravelVariantIdsRef.current = [];
    setLoading(false);
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || !store) return;

    setUploading(true);
    const newImages: string[] = [];

    if (isLaravelAuthEnabled()) {
      for (const file of Array.from(files)) {
        if (!file.type.startsWith('image/')) {
          continue;
        }
        if (file.size > 1_500_000) {
          toast({
            variant: 'destructive',
            title: 'Image too large',
            description: 'Use images under 1.5MB, or paste an image URL in the API until file storage is enabled.',
          });
          continue;
        }
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(new Error('read failed'));
          reader.readAsDataURL(file);
        });
        newImages.push(dataUrl);
      }
      setImages([...images, ...newImages]);
      setUploading(false);
      return;
    }

    for (const file of Array.from(files)) {
      const fileExt = file.name.split('.').pop();
      const fileName = `${store.id}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(fileName, file);

      if (uploadError) {
        toast({ variant: 'destructive', title: 'Upload failed', description: uploadError.message });
        continue;
      }

      const { data: urlData } = supabase.storage
        .from('product-images')
        .getPublicUrl(fileName);

      newImages.push(urlData.publicUrl);
    }

    setImages([...images, ...newImages]);
    setUploading(false);
  }

  function removeImage(index: number) {
    setImages(images.filter((_, i) => i !== index));
  }

  function generateSlug(name: string) {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }

  function generateSKU() {
    const prefix = store?.name?.substring(0, 3).toUpperCase() || 'PRD';
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `${prefix}-${timestamp}-${random}`;
  }

  // Generate keywords from product name
  function generateKeywords(name: string): string {
    if (!name.trim()) return '';
    const words = name.toLowerCase().split(/\s+/).filter(w => w.length > 2);
    return words.slice(0, 5).join(', ');
  }

  // Auto-inherit SEO from product name (only if fields are empty)
  const handleNameChange = useCallback((newName: string) => {
    setForm(prev => {
      const updates: Partial<ProductFormData> = { name: newName };
      
      // Only auto-fill if the field is empty (not edited by user)
      if (!prev.meta_title || prev.meta_title === prev.name) {
        updates.meta_title = newName;
      }
      if (!prev.custom_slug || prev.custom_slug === generateSlug(prev.name)) {
        updates.custom_slug = generateSlug(newName);
      }
      if (!prev.seo_keywords || prev.seo_keywords === generateKeywords(prev.name)) {
        updates.seo_keywords = generateKeywords(newName);
      }
      
      return { ...prev, ...updates };
    });
  }, []);

  // Auto-fill meta description from short description
  const handleShortDescriptionChange = useCallback((newDesc: string) => {
    setForm(prev => {
      const updates: Partial<ProductFormData> = { short_description: newDesc };
      
      // Auto-fill meta description if empty or matches previous short description
      if (!prev.meta_description || prev.meta_description === prev.short_description) {
        updates.meta_description = newDesc.slice(0, 160);
      }
      
      return { ...prev, ...updates };
    });
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!store) return;

    if (!form.name.trim() || !form.price) {
      toast({ variant: 'destructive', title: 'Name and price are required' });
      return;
    }

    setSaving(true);

    // Generate SEO-friendly slug: custom_slug > meta_title > name
    const seoSlug = form.custom_slug.trim()
      ? generateSlug(form.custom_slug)
      : form.meta_title 
        ? generateSlug(form.meta_title)
        : generateSlug(form.name);

    // Auto-generate SKU if not provided
    const productSKU = form.sku.trim() || generateSKU();

    if (isLaravelAuthEnabled()) {
      const categoryIds =
        selectedCategories.length > 0
          ? selectedCategories
          : form.category_id
            ? [form.category_id]
            : [];

      const productPayload: Record<string, unknown> = {
        name: form.name.trim(),
        slug: seoSlug,
        description: form.description || null,
        short_description: form.short_description || null,
        price: parseFloat(form.price),
        compare_at_price: form.compare_at_price ? parseFloat(form.compare_at_price) : null,
        cost_price: form.cost_price ? parseFloat(form.cost_price) : null,
        sku: productSKU,
        barcode: form.barcode || null,
        quantity: parseInt(form.quantity, 10) || 0,
        weight: form.weight ? parseFloat(form.weight) : null,
        is_active: form.is_active,
        is_featured: form.is_featured,
        track_quantity: form.track_quantity,
        allow_backorder: form.allow_backorder,
        meta_title: form.meta_title || null,
        meta_description: form.meta_description || null,
        tags: form.tags ? form.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
        seo_keywords: form.seo_keywords
          ? form.seo_keywords.split(',').map((t) => t.trim()).filter(Boolean)
          : [],
        images,
        info_sections: JSON.parse(JSON.stringify(infoSections)),
        countdown_ends_at: form.countdown_ends_at
          ? new Date(form.countdown_ends_at).toISOString()
          : null,
        countdown_text: form.countdown_text || null,
      };

      if (categoryIds.length > 0) {
        productPayload.category_ids = categoryIds;
      } else if (isEditing) {
        productPayload.category_ids = [];
      }

      try {
        let productId = id;
        if (isEditing && id) {
          await laravelPatchProduct(store.id, id, productPayload);
          toast({ title: 'Product updated' });
        } else {
          productId = await laravelCreateProduct(store.id, productPayload);
          toast({ title: 'Product created' });
        }

        if (productId) {
          const variantInputs: VariantSyncInput[] = variants.map((v) => ({
            id: v.id,
            name: v.name,
            sku: v.sku || '',
            price:
              v.price === null || v.price === undefined
                ? null
                : typeof v.price === 'number'
                  ? v.price
                  : parseFloat(String(v.price)),
            compare_at_price:
              v.compare_at_price === null || v.compare_at_price === undefined
                ? null
                : typeof v.compare_at_price === 'number'
                  ? v.compare_at_price
                  : parseFloat(String(v.compare_at_price)),
            quantity: v.quantity,
            is_active: v.is_active,
            options: v.options || {},
            images: v.images || [],
          }));
          await laravelSyncProductVariants(
            store.id,
            productId,
            variantInputs,
            isEditing ? initialLaravelVariantIdsRef.current : [],
          );
        }

        navigate('/dashboard/products');
      } catch (e) {
        toast({
          variant: 'destructive',
          title: isEditing ? 'Error updating product' : 'Error creating product',
          description: formatLaravelError(e),
        });
      }
      setSaving(false);
      return;
    }

    const productData = {
      store_id: store.id,
      name: form.name.trim(),
      slug: seoSlug,
      description: form.description || null,
      short_description: form.short_description || null,
      price: parseFloat(form.price),
      compare_at_price: form.compare_at_price ? parseFloat(form.compare_at_price) : null,
      cost_price: form.cost_price ? parseFloat(form.cost_price) : null,
      sku: productSKU,
      barcode: form.barcode || null,
      quantity: parseInt(form.quantity) || 0,
      weight: form.weight ? parseFloat(form.weight) : null,
      is_active: form.is_active,
      is_featured: form.is_featured,
      track_quantity: form.track_quantity,
      allow_backorder: form.allow_backorder,
      meta_title: form.meta_title || null,
      meta_description: form.meta_description || null,
      tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      seo_keywords: form.seo_keywords ? form.seo_keywords.split(',').map(t => t.trim()).filter(Boolean) : [],
      images,
      info_sections: JSON.parse(JSON.stringify(infoSections)),
      category_id: form.category_id || null,
      countdown_ends_at: form.countdown_ends_at ? new Date(form.countdown_ends_at).toISOString() : null,
      countdown_text: form.countdown_text || null,
    };

    let productId = id;

    if (isEditing) {
      const { error } = await supabase
        .from('products')
        .update(productData)
        .eq('id', id);

      if (error) {
        toast({ variant: 'destructive', title: 'Error updating product', description: error.message });
        setSaving(false);
        return;
      }

      toast({ title: 'Product updated' });
    } else {
      const { data, error } = await supabase
        .from('products')
        .insert(productData)
        .select('id')
        .single();

      if (error) {
        toast({ variant: 'destructive', title: 'Error creating product', description: error.message });
        setSaving(false);
        return;
      }

      productId = data.id;
      toast({ title: 'Product created' });
    }

    // Handle variants
    if (productId) {
      // Delete existing variants that are no longer in the list
      const existingVariantIds = variants.filter(v => v.id).map(v => v.id);
      if (isEditing) {
        await supabase
          .from('product_variants')
          .delete()
          .eq('product_id', productId)
          .not('id', 'in', `(${existingVariantIds.length > 0 ? existingVariantIds.join(',') : '00000000-0000-0000-0000-000000000000'})`);
      }

      // Upsert variants
      for (const variant of variants) {
        const variantData = {
          product_id: productId,
          name: variant.name,
          sku: variant.sku || null,
          price: variant.price,
          compare_at_price: variant.compare_at_price,
          quantity: variant.quantity,
          is_active: variant.is_active,
          options: variant.options,
          images: variant.images || [],
        };

        if (variant.id) {
          await supabase
            .from('product_variants')
            .update(variantData)
            .eq('id', variant.id);
        } else {
          await supabase
            .from('product_variants')
            .insert(variantData);
        }
      }

      // Handle multi-category assignments
      if (productId) {
        await supabase.from('product_categories').delete().eq('product_id', productId);
        if (selectedCategories.length > 0) {
          const { error: catError } = await supabase.from('product_categories').insert(
            selectedCategories.map(catId => ({ product_id: productId as string, category_id: catId }))
          );
          if (catError) console.error('Category assignment error:', catError);
        }

        // Handle label assignments
        await supabase.from('product_label_assignments').delete().eq('product_id', productId);
        if (selectedLabels.length > 0) {
          const { error: labelError } = await supabase.from('product_label_assignments').insert(
            selectedLabels.map(labelId => ({ product_id: productId as string, label_id: labelId }))
          );
          if (labelError) console.error('Label assignment error:', labelError);
        }
      }
    }

    navigate('/dashboard/products');
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Show product limit reached message
  if (isAtProductLimit) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button type="button" variant="ghost" size="icon" onClick={() => navigate('/dashboard/products')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-foreground">Add Product</h2>
          </div>
        </div>

        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Product Limit Reached</AlertTitle>
          <AlertDescription>
            You've reached the maximum of {subscription.limits.products} products for your {subscription.plan.charAt(0).toUpperCase() + subscription.plan.slice(1)} plan.
            Upgrade to add more products.
          </AlertDescription>
        </Alert>

        <UpgradePrompt 
          feature="Unlimited Products" 
          currentPlan={subscription.plan}
          requiredPlan="grow"
        />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center gap-4">
        <Button type="button" variant="ghost" size="icon" onClick={() => navigate('/dashboard/products')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <h2 className="text-2xl font-bold text-foreground">
            {isEditing ? 'Edit Product' : 'Add Product'}
          </h2>
          {!isEditing && subscription.limits.products !== -1 && (
            <p className="text-sm text-muted-foreground">
              Products: {productLimitInfo}
            </p>
          )}
        </div>
        <Button type="submit" disabled={saving}>
          {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isEditing ? 'Save Changes' : 'Create Product'}
        </Button>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Info */}
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Product Name *</Label>
                <Input
                  id="name"
                  value={form.name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="e.g. Wireless Headphones"
                />
                <p className="text-xs text-muted-foreground">
                  SEO fields auto-fill from name. Edit them below if needed.
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="short_description">Short Description</Label>
                <Input
                  id="short_description"
                  value={form.short_description}
                  onChange={(e) => handleShortDescriptionChange(e.target.value)}
                  placeholder="Brief product summary"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Full Description</Label>
                <Textarea
                  id="description"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Detailed product description..."
                  rows={5}
                />
              </div>
            </CardContent>
          </Card>

          {/* Images */}
          <Card>
            <CardHeader>
              <CardTitle>Images</CardTitle>
              <CardDescription>Upload product images (first image is the main image)</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {images.map((img, idx) => (
                  <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border border-border group">
                    <img src={img} alt={`Product ${idx + 1}`} className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      className="absolute top-2 right-2 h-6 w-6 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="h-4 w-4" />
                    </button>
                    {idx === 0 && (
                      <span className="absolute bottom-2 left-2 text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded">
                        Main
                      </span>
                    )}
                  </div>
                ))}
                <label className="aspect-square rounded-lg border-2 border-dashed border-border hover:border-primary/50 flex flex-col items-center justify-center cursor-pointer transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    className="hidden"
                    disabled={uploading}
                  />
                  {uploading ? (
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  ) : (
                    <>
                      <Upload className="h-6 w-6 text-muted-foreground mb-2" />
                      <span className="text-xs text-muted-foreground">Upload</span>
                    </>
                  )}
                </label>
              </div>
            </CardContent>
          </Card>

          {/* Pricing */}
          <Card>
            <CardHeader>
              <CardTitle>Pricing</CardTitle>
            </CardHeader>
            <CardContent className="grid sm:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="price">Price *</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="0.00"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="compare_at_price">Compare at Price</Label>
                <Input
                  id="compare_at_price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.compare_at_price}
                  onChange={(e) => setForm({ ...form, compare_at_price: e.target.value })}
                  placeholder="0.00"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cost_price">Cost Price</Label>
                <Input
                  id="cost_price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.cost_price}
                  onChange={(e) => setForm({ ...form, cost_price: e.target.value })}
                  placeholder="0.00"
                />
              </div>
            </CardContent>
          </Card>

          {/* Variants */}
          <VariantEditor 
            variants={variants} 
            onChange={setVariants} 
            basePrice={parseFloat(form.price) || 0}
          />

          {/* Info Sections */}
          <InfoSectionsEditor
            sections={infoSections}
            onChange={setInfoSections}
          />

          {/* Inventory */}
          <Card>
            <CardHeader>
              <CardTitle>Inventory</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="sku">SKU</Label>
                  <Input
                    id="sku"
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    placeholder="SKU-001"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="barcode">Barcode</Label>
                  <Input
                    id="barcode"
                    value={form.barcode}
                    onChange={(e) => setForm({ ...form, barcode: e.target.value })}
                    placeholder="1234567890"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="quantity">Quantity</Label>
                  <Input
                    id="quantity"
                    type="number"
                    min="0"
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                  />
                </div>
              </div>
              <div className="flex flex-wrap gap-6">
                <div className="flex items-center gap-2">
                  <Switch
                    id="track_quantity"
                    checked={form.track_quantity}
                    onCheckedChange={(checked) => setForm({ ...form, track_quantity: checked })}
                  />
                  <Label htmlFor="track_quantity">Track quantity</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="allow_backorder"
                    checked={form.allow_backorder}
                    onCheckedChange={(checked) => setForm({ ...form, allow_backorder: checked })}
                  />
                  <Label htmlFor="allow_backorder">Allow backorders</Label>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* SEO */}
          <Card>
            <CardHeader>
              <CardTitle>SEO</CardTitle>
              <CardDescription>Optimize for search engines</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="custom_slug">URL Slug</Label>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">/product/</span>
                  <Input
                    id="custom_slug"
                    value={form.custom_slug}
                    onChange={(e) => setForm({ ...form, custom_slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })}
                    placeholder={generateSlug(form.name) || 'your-product-url'}
                    className="flex-1"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Leave empty to auto-generate from product name
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="meta_title">Meta Title</Label>
                <Input
                  id="meta_title"
                  value={form.meta_title}
                  onChange={(e) => setForm({ ...form, meta_title: e.target.value })}
                  placeholder={form.name || 'SEO title'}
                  maxLength={60}
                />
                <p className="text-xs text-muted-foreground">
                  {form.meta_title.length}/60 characters
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="meta_description">Meta Description</Label>
                <Textarea
                  id="meta_description"
                  value={form.meta_description}
                  onChange={(e) => setForm({ ...form, meta_description: e.target.value })}
                  placeholder="SEO description"
                  rows={2}
                  maxLength={160}
                />
                <p className="text-xs text-muted-foreground">
                  {form.meta_description.length}/160 characters
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="seo_keywords">SEO Keywords</Label>
                <Input
                  id="seo_keywords"
                  value={form.seo_keywords}
                  onChange={(e) => setForm({ ...form, seo_keywords: e.target.value })}
                  placeholder="keyword1, keyword2, keyword3"
                />
                <p className="text-xs text-muted-foreground">
                  Comma-separated keywords for search optimization
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="tags">Tags</Label>
                <Input
                  id="tags"
                  value={form.tags}
                  onChange={(e) => setForm({ ...form, tags: e.target.value })}
                  placeholder="tag1, tag2, tag3"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* AI Assistant */}
          {store && (
            <AIProductAssistant
              storeId={store.id}
              plan={subscription.plan}
              productName={form.name}
              shortDescription={form.short_description}
              category={categories.find(c => c.id === form.category_id)?.name}
              onGenerated={(content) => {
                setForm(prev => ({
                  ...prev,
                  meta_title: content.meta_title || prev.meta_title,
                  meta_description: content.meta_description || prev.meta_description,
                  short_description: content.short_description || prev.short_description,
                  description: content.description || prev.description,
                  seo_keywords: content.seo_keywords?.join(', ') || prev.seo_keywords,
                }));
              }}
            />
          )}

          {/* Multi-Category Selection */}
          <CategoryCheckboxList
            categories={categories}
            selectedCategories={selectedCategories}
            onChange={setSelectedCategories}
          />

          <Card>
            <CardHeader>
              <CardTitle>Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="is_active">Active</Label>
                <Switch
                  id="is_active"
                  checked={form.is_active}
                  onCheckedChange={(checked) => setForm({ ...form, is_active: checked })}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="is_featured">Featured</Label>
                <Switch
                  id="is_featured"
                  checked={form.is_featured}
                  onCheckedChange={(checked) => setForm({ ...form, is_featured: checked })}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Shipping</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label htmlFor="weight">Weight (kg)</Label>
                <Input
                  id="weight"
                  type="number"
                  step="0.001"
                  min="0"
                  value={form.weight}
                  onChange={(e) => setForm({ ...form, weight: e.target.value })}
                  placeholder="0.5"
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
