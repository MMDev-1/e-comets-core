import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useStore } from '@/hooks/useStore';
import { isLaravelAuthEnabled } from '@/lib/laravelApi';
import {
  formatLaravelError,
  laravelCreateCategory,
  laravelDeleteCategory,
  laravelListCategories,
  laravelUpdateCategory,
} from '@/lib/merchantApi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { RichTextEditor } from '@/components/ui/rich-text-editor';
import { useToast } from '@/hooks/use-toast';
import { 
  Plus, Pencil, Trash2, FolderTree, Loader2, Upload, X, 
  Menu, Image as ImageIcon, Layers, Search, Eye, EyeOff,
  Grid3X3, LayoutGrid, Tag, FileText, ChevronRight, ChevronDown, GripVertical,
  RefreshCw, Sparkles
} from 'lucide-react';
import { CategoryHierarchyTree } from './CategoryHierarchyTree';

// Popular icon options for categories
const ICON_OPTIONS = [
  { value: 'shirt', label: 'Clothing', icon: '👕' },
  { value: 'shoe', label: 'Shoes', icon: '👟' },
  { value: 'bag', label: 'Bags', icon: '👜' },
  { value: 'watch', label: 'Watches', icon: '⌚' },
  { value: 'glasses', label: 'Accessories', icon: '👓' },
  { value: 'ring', label: 'Jewelry', icon: '💍' },
  { value: 'cosmetics', label: 'Beauty', icon: '💄' },
  { value: 'electronics', label: 'Electronics', icon: '📱' },
  { value: 'home', label: 'Home', icon: '🏠' },
  { value: 'food', label: 'Food', icon: '🍕' },
  { value: 'sports', label: 'Sports', icon: '⚽' },
  { value: 'toys', label: 'Toys', icon: '🧸' },
  { value: 'books', label: 'Books', icon: '📚' },
  { value: 'health', label: 'Health', icon: '💊' },
  { value: 'baby', label: 'Baby', icon: '👶' },
  { value: 'pet', label: 'Pets', icon: '🐾' },
  { value: 'gift', label: 'Gifts', icon: '🎁' },
  { value: 'sale', label: 'Sale', icon: '🏷️' },
  { value: 'new', label: 'New', icon: '✨' },
  { value: 'star', label: 'Featured', icon: '⭐' },
];

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  is_active: boolean;
  sort_order: number;
  parent_id: string | null;
  show_in_mega_menu: boolean;
  icon: string | null;
  wallpaper_url: string | null;
  meta_title: string | null;
  meta_description: string | null;
}

export function CategoryList() {
  const { store } = useStore();
  const { toast } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadingWallpaper, setUploadingWallpaper] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('basic');
  const [viewMode, setViewMode] = useState<'table' | 'tree'>('tree');
  const [regeneratingSEO, setRegeneratingSEO] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [sortOrder, setSortOrder] = useState(0);
  const [parentId, setParentId] = useState<string | null>(null);
  const [showInMegaMenu, setShowInMegaMenu] = useState(true);
  const [icon, setIcon] = useState<string | null>(null);
  const [wallpaperUrl, setWallpaperUrl] = useState('');
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');

  useEffect(() => {
    if (store) {
      fetchCategories();
    }
  }, [store]);

  async function fetchCategories() {
    if (!store) return;

    if (isLaravelAuthEnabled()) {
      try {
        const rows = await laravelListCategories(store.id);
        setCategories(rows as Category[]);
      } catch (e) {
        toast({
          title: 'Error',
          description: formatLaravelError(e),
          variant: 'destructive',
        });
      }
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('store_id', store.id)
      .order('sort_order', { ascending: true });

    if (error) {
      toast({ title: 'Error', description: 'Failed to fetch categories', variant: 'destructive' });
    } else {
      setCategories((data as Category[]) || []);
    }
    setLoading(false);
  }

  function generateSlug(text: string) {
    return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }

  function resetForm() {
    setName('');
    setSlug('');
    setDescription('');
    setIsActive(true);
    setSortOrder(0);
    setParentId(null);
    setShowInMegaMenu(true);
    setIcon(null);
    setWallpaperUrl('');
    setMetaTitle('');
    setMetaDescription('');
    setEditingCategory(null);
    setActiveTab('basic');
  }

  function openEditDialog(category: Category) {
    setEditingCategory(category);
    setName(category.name);
    setSlug(category.slug);
    setDescription(category.description || '');
    setIsActive(category.is_active);
    setSortOrder(category.sort_order);
    setParentId(category.parent_id);
    setShowInMegaMenu(category.show_in_mega_menu ?? true);
    setIcon(category.icon);
    setWallpaperUrl(category.wallpaper_url || '');
    setMetaTitle(category.meta_title || '');
    setMetaDescription(category.meta_description || '');
    setActiveTab('basic');
    setDialogOpen(true);
  }

  async function uploadFile(file: File, folder: string) {
    if (!store) return null;

    if (isLaravelAuthEnabled()) {
      if (!file.type.startsWith('image/') || file.size > 1_500_000) {
        toast({
          title: 'Error',
          description: 'Use images under 1.5MB until merchant file storage is enabled.',
          variant: 'destructive',
        });
        return null;
      }
      return await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('read failed'));
        reader.readAsDataURL(file);
      });
    }

    const fileExt = file.name.split('.').pop();
    const fileName = `${store.id}/${folder}-${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('product-images')
      .upload(fileName, file);

    if (uploadError) {
      toast({ title: 'Error', description: 'Failed to upload file', variant: 'destructive' });
      return null;
    }

    const { data: { publicUrl } } = supabase.storage
      .from('product-images')
      .getPublicUrl(fileName);

    return publicUrl;
  }

  async function handleWallpaperUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setUploadingWallpaper(true);
    const url = await uploadFile(file, 'category-wallpaper');
    if (url) setWallpaperUrl(url);
    setUploadingWallpaper(false);
  }

  async function handleSave() {
    if (!store || !name.trim()) {
      toast({ title: 'Error', description: 'Category name is required', variant: 'destructive' });
      return;
    }

    setSaving(true);
    const categorySlug = slug || generateSlug(name);
    
    // Auto-generate SEO fields if empty
    const autoMetaTitle = metaTitle.trim() || `${name.trim()} - Shop Now`;
    const plainDescription = description.replace(/<[^>]*>/g, '').trim();
    const autoMetaDescription = metaDescription.trim() || 
      (plainDescription ? plainDescription.slice(0, 155) + (plainDescription.length > 155 ? '...' : '') : `Browse our ${name.trim()} collection. Find the best products at great prices.`);

    const categoryData = {
      store_id: store.id,
      name: name.trim(),
      slug: categorySlug,
      description: description.trim() || null,
      image_url: null, // Removed image_url in favor of wallpaper
      is_active: isActive,
      sort_order: sortOrder,
      parent_id: parentId,
      show_in_mega_menu: showInMegaMenu,
      icon: icon,
      wallpaper_url: wallpaperUrl.trim() || null,
      meta_title: autoMetaTitle,
      meta_description: autoMetaDescription,
    };

    if (isLaravelAuthEnabled()) {
      const apiBody: Record<string, unknown> = {
        name: categoryData.name,
        slug: categoryData.slug,
        description: categoryData.description,
        image_url: null,
        is_active: categoryData.is_active,
        sort_order: categoryData.sort_order,
        parent_id: parentId,
        show_in_mega_menu: categoryData.show_in_mega_menu,
        icon: categoryData.icon,
        wallpaper_url: categoryData.wallpaper_url,
        meta_title: categoryData.meta_title,
        meta_description: categoryData.meta_description,
      };
      try {
        if (editingCategory) {
          await laravelUpdateCategory(store.id, editingCategory.id, apiBody);
          toast({ title: 'Success', description: 'Category updated' });
        } else {
          await laravelCreateCategory(store.id, apiBody);
          toast({ title: 'Success', description: 'Category created' });
        }
        fetchCategories();
        setDialogOpen(false);
        resetForm();
      } catch (e) {
        toast({
          title: 'Error',
          description: formatLaravelError(e),
          variant: 'destructive',
        });
      }
      setSaving(false);
      return;
    }

    if (editingCategory) {
      const { error } = await supabase
        .from('categories')
        .update(categoryData)
        .eq('id', editingCategory.id);

      if (error) {
        toast({ title: 'Error', description: 'Failed to update category', variant: 'destructive' });
      } else {
        toast({ title: 'Success', description: 'Category updated' });
        fetchCategories();
        setDialogOpen(false);
        resetForm();
      }
    } else {
      const { error } = await supabase
        .from('categories')
        .insert(categoryData);

      if (error) {
        toast({ title: 'Error', description: 'Failed to create category', variant: 'destructive' });
      } else {
        toast({ title: 'Success', description: 'Category created' });
        fetchCategories();
        setDialogOpen(false);
        resetForm();
      }
    }
    setSaving(false);
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this category?')) return;
    if (!store) return;

    if (isLaravelAuthEnabled()) {
      try {
        await laravelDeleteCategory(store.id, id);
        toast({ title: 'Success', description: 'Category deleted' });
        fetchCategories();
      } catch (e) {
        toast({
          title: 'Error',
          description: formatLaravelError(e),
          variant: 'destructive',
        });
      }
      return;
    }

    const { error } = await supabase
      .from('categories')
      .delete()
      .eq('id', id);

    if (error) {
      toast({ title: 'Error', description: 'Failed to delete category', variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: 'Category deleted' });
      fetchCategories();
    }
  }

  async function toggleMegaMenu(category: Category) {
    if (!store) return;
    if (isLaravelAuthEnabled()) {
      try {
        await laravelUpdateCategory(store.id, category.id, {
          show_in_mega_menu: !category.show_in_mega_menu,
        });
        fetchCategories();
      } catch (e) {
        toast({
          title: 'Error',
          description: formatLaravelError(e),
          variant: 'destructive',
        });
      }
      return;
    }
    const { error } = await supabase
      .from('categories')
      .update({ show_in_mega_menu: !category.show_in_mega_menu })
      .eq('id', category.id);

    if (error) {
      toast({ title: 'Error', description: 'Failed to update category', variant: 'destructive' });
    } else {
      fetchCategories();
    }
  }

  async function toggleActive(category: Category) {
    if (!store) return;
    if (isLaravelAuthEnabled()) {
      try {
        await laravelUpdateCategory(store.id, category.id, { is_active: !category.is_active });
        fetchCategories();
      } catch (e) {
        toast({
          title: 'Error',
          description: formatLaravelError(e),
          variant: 'destructive',
        });
      }
      return;
    }
    const { error } = await supabase
      .from('categories')
      .update({ is_active: !category.is_active })
      .eq('id', category.id);

    if (error) {
      toast({ title: 'Error', description: 'Failed to update category', variant: 'destructive' });
    } else {
      fetchCategories();
    }
  }

  async function handleReorder(categoryId: string, newParentId: string | null, newSortOrder: number) {
    if (!store) return;
    if (isLaravelAuthEnabled()) {
      try {
        await laravelUpdateCategory(store.id, categoryId, {
          parent_id: newParentId,
          sort_order: newSortOrder,
        });
        toast({ title: 'Success', description: 'Category reordered' });
        fetchCategories();
      } catch (e) {
        toast({
          title: 'Error',
          description: formatLaravelError(e),
          variant: 'destructive',
        });
      }
      return;
    }
    const { error } = await supabase
      .from('categories')
      .update({ parent_id: newParentId, sort_order: newSortOrder })
      .eq('id', categoryId);

    if (error) {
      toast({ title: 'Error', description: 'Failed to reorder category', variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: 'Category reordered' });
      fetchCategories();
    }
  }

  function generateSEOForCategory(categoryName: string, categoryDescription: string | null) {
    const plainDescription = (categoryDescription || '').replace(/<[^>]*>/g, '').trim();
    const metaTitle = `${categoryName.trim()} - Shop Now`;
    const metaDescription = plainDescription 
      ? plainDescription.slice(0, 155) + (plainDescription.length > 155 ? '...' : '')
      : `Browse our ${categoryName.trim()} collection. Find the best products at great prices.`;
    return { metaTitle, metaDescription };
  }

  async function handleBulkRegenerateSEO() {
    if (!store || categories.length === 0) return;
    
    setRegeneratingSEO(true);
    let successCount = 0;
    let errorCount = 0;

    for (const category of categories) {
      const { metaTitle, metaDescription } = generateSEOForCategory(category.name, category.description);

      if (isLaravelAuthEnabled()) {
        try {
          await laravelUpdateCategory(store.id, category.id, {
            meta_title: metaTitle,
            meta_description: metaDescription,
          });
          successCount++;
        } catch {
          errorCount++;
        }
        continue;
      }

      const { error } = await supabase
        .from('categories')
        .update({ 
          meta_title: metaTitle,
          meta_description: metaDescription 
        })
        .eq('id', category.id);

      if (error) {
        errorCount++;
      } else {
        successCount++;
      }
    }

    setRegeneratingSEO(false);
    fetchCategories();

    if (errorCount > 0) {
      toast({ 
        title: 'Partial Success', 
        description: `Regenerated SEO for ${successCount} categories. ${errorCount} failed.`,
        variant: 'destructive'
      });
    } else {
      toast({ 
        title: 'Success', 
        description: `Regenerated SEO for all ${successCount} categories`
      });
    }
  }

  function handleAddChildCategory(parentId: string) {
    setParentId(parentId);
    setDialogOpen(true);
  }

  function getCategoryName(id: string | null) {
    if (!id) return '—';
    const cat = categories.find(c => c.id === id);
    return cat?.name || '—';
  }

  function getIconEmoji(iconValue: string | null) {
    if (!iconValue) return null;
    const iconOption = ICON_OPTIONS.find(opt => opt.value === iconValue);
    return iconOption?.icon || null;
  }

  const filteredCategories = categories.filter(cat => 
    cat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    cat.slug.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const topLevelCategories = filteredCategories.filter(c => !c.parent_id);
  const getChildren = (parentId: string) => filteredCategories.filter(c => c.parent_id === parentId);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Categories</h2>
          <p className="text-muted-foreground">Organize your products with categories and mega menu settings</p>
        </div>
        <div className="flex gap-2">
          {categories.length > 0 && (
            <Button 
              variant="outline" 
              onClick={handleBulkRegenerateSEO}
              disabled={regeneratingSEO}
            >
              {regeneratingSEO ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4 mr-2" />
              )}
              Regenerate All SEO
            </Button>
          )}
          <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Category
              </Button>
            </DialogTrigger>
          <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingCategory ? 'Edit Category' : 'New Category'}</DialogTitle>
              <DialogDescription>
                Configure category details, appearance, and SEO settings
              </DialogDescription>
            </DialogHeader>
            
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="basic" className="gap-2">
                  <Tag className="h-4 w-4 text-muted-foreground" />
                  Basic
                </TabsTrigger>
                <TabsTrigger value="appearance" className="gap-2">
                  <Layers className="h-4 w-4 text-muted-foreground" />
                  Appearance
                </TabsTrigger>
                <TabsTrigger value="seo" className="gap-2">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  SEO
                </TabsTrigger>
              </TabsList>

              <TabsContent value="basic" className="space-y-4 mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Name *</Label>
                    <Input 
                      id="name" 
                      value={name} 
                      onChange={(e) => { setName(e.target.value); if (!editingCategory) setSlug(generateSlug(e.target.value)); }}
                      placeholder="e.g., Electronics"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="slug">Slug</Label>
                    <Input 
                      id="slug" 
                      value={slug} 
                      onChange={(e) => setSlug(e.target.value)}
                      placeholder="e.g., electronics"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <p className="text-xs text-muted-foreground mb-2">Rich text description displayed on category pages</p>
                  <RichTextEditor 
                    value={description} 
                    onChange={setDescription}
                    placeholder="Describe this category..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="parent">Parent Category</Label>
                    <Select value={parentId || 'none'} onValueChange={(v) => setParentId(v === 'none' ? null : v)}>
                      <SelectTrigger>
                        <SelectValue placeholder="None (top-level)" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None (top-level)</SelectItem>
                        {categories.filter(c => c.id !== editingCategory?.id && !c.parent_id).map(cat => (
                          <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sortOrder">Sort Order</Label>
                    <Input 
                      id="sortOrder" 
                      type="number"
                      value={sortOrder} 
                      onChange={(e) => setSortOrder(parseInt(e.target.value) || 0)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/30">
                    <div className="flex items-center gap-3">
                      <Eye className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">Active</p>
                        <p className="text-xs text-muted-foreground">Show on storefront</p>
                      </div>
                    </div>
                    <Switch checked={isActive} onCheckedChange={setIsActive} />
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/30">
                    <div className="flex items-center gap-3">
                      <Menu className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">Mega Menu</p>
                        <p className="text-xs text-muted-foreground">Show in navigation</p>
                      </div>
                    </div>
                    <Switch checked={showInMegaMenu} onCheckedChange={setShowInMegaMenu} />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="appearance" className="space-y-4 mt-4">
                {/* Icon Selection */}
                <div className="space-y-2">
                  <Label>Category Icon</Label>
                  <p className="text-xs text-muted-foreground mb-2">Choose an icon to represent this category</p>
                  <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
                    {ICON_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setIcon(icon === opt.value ? null : opt.value)}
                        className={`h-10 w-10 rounded-lg border-2 flex items-center justify-center text-xl hover:bg-muted transition-colors ${
                          icon === opt.value ? 'border-primary bg-primary/10' : 'border-muted'
                        }`}
                        title={opt.label}
                      >
                        {opt.icon}
                      </button>
                    ))}
                  </div>
                  {icon && (
                    <p className="text-sm text-muted-foreground mt-2">
                      Selected: {ICON_OPTIONS.find(o => o.value === icon)?.label}
                    </p>
                  )}
                </div>

                {/* Wallpaper Upload */}
                <div className="space-y-2">
                  <Label>Category Wallpaper</Label>
                  <p className="text-xs text-muted-foreground mb-2">Banner image displayed on category pages (recommended: 1920x400)</p>
                  {wallpaperUrl ? (
                    <div className="relative w-full h-32 rounded-lg overflow-hidden border group">
                      <img src={wallpaperUrl} alt="Wallpaper" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <label className="cursor-pointer">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleWallpaperUpload}
                            className="hidden"
                          />
                          <Button variant="secondary" size="sm" asChild>
                            <span>
                              <Upload className="h-4 w-4 mr-1" />
                              Replace
                            </span>
                          </Button>
                        </label>
                        <Button variant="destructive" size="sm" onClick={() => setWallpaperUrl('')}>
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                      {uploadingWallpaper && (
                        <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                          <Loader2 className="h-6 w-6 animate-spin text-white" />
                        </div>
                      )}
                    </div>
                  ) : (
                    <label className="cursor-pointer block">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleWallpaperUpload}
                        className="hidden"
                      />
                      <div className="border-2 border-dashed rounded-lg p-8 flex flex-col items-center justify-center gap-2 hover:border-primary/50 transition-colors">
                        {uploadingWallpaper ? (
                          <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        ) : (
                          <>
                            <div className="p-3 rounded-full bg-muted">
                              <ImageIcon className="h-6 w-6 text-muted-foreground" />
                            </div>
                            <p className="text-sm font-medium">Upload Wallpaper</p>
                            <p className="text-xs text-muted-foreground">
                              PNG, JPG up to 5MB
                            </p>
                          </>
                        )}
                      </div>
                    </label>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="seo" className="space-y-4 mt-4">
                <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 mb-4">
                  <p className="text-sm text-blue-800 dark:text-blue-200">
                    💡 SEO fields are auto-generated from name and description if left empty
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="metaTitle">Meta Title</Label>
                  <Input 
                    id="metaTitle" 
                    value={metaTitle} 
                    onChange={(e) => setMetaTitle(e.target.value)}
                    placeholder={`${name || 'Category Name'} - Shop Now`}
                    maxLength={60}
                  />
                  <p className="text-xs text-muted-foreground">{metaTitle.length}/60 characters</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="metaDescription">Meta Description</Label>
                  <Textarea 
                    id="metaDescription" 
                    value={metaDescription} 
                    onChange={(e) => setMetaDescription(e.target.value)}
                    placeholder={description.replace(/<[^>]*>/g, '').slice(0, 100) || `Browse our ${name || 'category'} collection. Find the best products at great prices.`}
                    rows={3}
                    maxLength={160}
                  />
                  <p className="text-xs text-muted-foreground">{metaDescription.length}/160 characters</p>
                </div>

                {/* SEO Preview */}
                <div className="p-4 rounded-lg bg-muted/50 border">
                  <p className="text-xs text-muted-foreground mb-2">Search Result Preview</p>
                  <div className="space-y-1">
                    <p className="text-blue-600 text-lg font-medium truncate">
                      {metaTitle || `${name || 'Category Title'} - Shop Now`}
                    </p>
                    <p className="text-green-700 text-sm">
                      {store?.slug ? `yourstore.com/category/${slug || 'category-slug'}` : 'yourstore.com/category/...'}
                    </p>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {metaDescription || description.replace(/<[^>]*>/g, '').slice(0, 155) || `Browse our ${name || 'category'} collection. Find the best products at great prices.`}
                    </p>
                  </div>
                </div>
              </TabsContent>
            </Tabs>

            <DialogFooter className="mt-6">
              <Button variant="outline" onClick={() => { setDialogOpen(false); resetForm(); }}>Cancel</Button>
              <Button onClick={handleSave} disabled={saving || uploadingWallpaper}>
                {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                {editingCategory ? 'Update Category' : 'Create Category'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <FolderTree className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{categories.length}</p>
                <p className="text-xs text-muted-foreground">Total Categories</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-muted">
                <Eye className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold">{categories.filter(c => c.is_active).length}</p>
                <p className="text-xs text-muted-foreground">Active</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-muted">
                <Menu className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold">{categories.filter(c => c.show_in_mega_menu).length}</p>
                <p className="text-xs text-muted-foreground">In Mega Menu</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-muted">
                <Layers className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold">{categories.filter(c => !c.parent_id).length}</p>
                <p className="text-xs text-muted-foreground">Top Level</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and View Toggle */}
      <div className="flex gap-4 items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search categories..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
          <button
            onClick={() => setViewMode('tree')}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${
              viewMode === 'tree' ? 'bg-background shadow-sm' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <FolderTree className="h-4 w-4" />
            <span className="hidden sm:inline">Hierarchy</span>
          </button>
          <button
            onClick={() => setViewMode('table')}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${
              viewMode === 'table' ? 'bg-background shadow-sm' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <LayoutGrid className="h-4 w-4" />
            <span className="hidden sm:inline">Table</span>
          </button>
        </div>
      </div>

      {/* Categories View */}
      {filteredCategories.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FolderTree className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">
              {searchQuery ? 'No categories found' : 'No categories yet'}
            </h3>
            <p className="text-muted-foreground text-center mb-4">
              {searchQuery ? 'Try a different search term' : 'Create categories to organize your products'}
            </p>
          </CardContent>
        </Card>
      ) : viewMode === 'tree' ? (
        <CategoryHierarchyTree
          categories={filteredCategories}
          onEdit={openEditDialog}
          onDelete={handleDelete}
          onToggleMegaMenu={toggleMegaMenu}
          onToggleActive={toggleActive}
          onReorder={handleReorder}
          onAddChild={handleAddChildCategory}
        />
      ) : (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">All Categories</CardTitle>
            <CardDescription>
              Manage your store's category structure and navigation
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">Icon</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Parent</TableHead>
                  <TableHead className="text-center">Mega Menu</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                  <TableHead className="text-center">Order</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {renderCategoryRows(filteredCategories, null, 0)}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );

  function renderCategoryRows(allCategories: Category[], parentId: string | null, level: number): React.ReactNode {
    const categoriesAtLevel = allCategories.filter(c => c.parent_id === parentId);
    
    return categoriesAtLevel.map((category) => (
      <React.Fragment key={category.id}>
        <TableRow className={level === 0 ? "bg-muted/30" : ""}>
          <TableCell>
            <div 
              className="h-10 w-10 rounded-lg bg-background border flex items-center justify-center text-xl"
              style={{ marginLeft: `${level * 16}px` }}
            >
              {getIconEmoji(category.icon) || <FolderTree className="h-5 w-5 text-muted-foreground" />}
            </div>
          </TableCell>
          <TableCell>
            <div style={{ marginLeft: `${level * 16}px` }}>
              <div className="flex items-center gap-2">
                {level > 0 && <ChevronRight className="h-3 w-3 text-muted-foreground" />}
                <div>
                  <p className="font-medium">{category.name}</p>
                  <p className="text-xs text-muted-foreground">/{category.slug}</p>
                </div>
              </div>
            </div>
          </TableCell>
          <TableCell className="text-muted-foreground">
            {getCategoryName(category.parent_id)}
          </TableCell>
          <TableCell className="text-center">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => toggleMegaMenu(category)}
              className={category.show_in_mega_menu ? 'text-blue-600' : 'text-muted-foreground'}
            >
              {category.show_in_mega_menu ? <Menu className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            </Button>
          </TableCell>
          <TableCell className="text-center">
            <Badge 
              variant={category.is_active ? 'default' : 'secondary'}
              className="cursor-pointer"
              onClick={() => toggleActive(category)}
            >
              {category.is_active ? 'Active' : 'Inactive'}
            </Badge>
          </TableCell>
          <TableCell className="text-center text-muted-foreground">{category.sort_order}</TableCell>
          <TableCell className="text-right">
            <div className="flex justify-end gap-1">
              <Button variant="ghost" size="icon" onClick={() => openEditDialog(category)}>
                <Pencil className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => handleDelete(category.id)}>
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          </TableCell>
        </TableRow>
        {/* Recursively render children */}
        {renderCategoryRows(allCategories, category.id, level + 1)}
      </React.Fragment>
    ));
  }
}
