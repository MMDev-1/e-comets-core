import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Plus, Pencil, Trash2, Package, Image as ImageIcon } from 'lucide-react';
import { VariantImageUploader } from './VariantImageUploader';
import { supabase } from '@/integrations/supabase/client';
import { useStore } from '@/hooks/useStore';
import { isLaravelAuthEnabled } from '@/lib/laravelApi';
import { useToast } from '@/hooks/use-toast';

export interface ProductVariant {
  id?: string;
  name: string;
  sku: string;
  price: number | null;
  compare_at_price: number | null;
  quantity: number;
  is_active: boolean;
  options: Record<string, string>;
  images?: string[];
}

interface VariantEditorProps {
  variants: ProductVariant[];
  onChange: (variants: ProductVariant[]) => void;
  basePrice: number;
}

export function VariantEditor({ variants, onChange, basePrice }: VariantEditorProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const { store } = useStore();
  const { toast } = useToast();
  
  // Form state
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [price, setPrice] = useState('');
  const [compareAtPrice, setCompareAtPrice] = useState('');
  const [quantity, setQuantity] = useState('0');
  const [isActive, setIsActive] = useState(true);
  const [optionType, setOptionType] = useState('');
  const [optionValue, setOptionValue] = useState('');
  const [images, setImages] = useState<string[]>([]);

  function resetForm() {
    setName('');
    setSku('');
    setPrice('');
    setCompareAtPrice('');
    setQuantity('0');
    setIsActive(true);
    setOptionType('');
    setOptionValue('');
    setImages([]);
    setEditingIndex(null);
  }

  function openAddDialog() {
    resetForm();
    setDialogOpen(true);
  }

  function openEditDialog(index: number) {
    const variant = variants[index];
    setEditingIndex(index);
    setName(variant.name);
    setSku(variant.sku || '');
    setPrice(variant.price?.toString() || '');
    setCompareAtPrice(variant.compare_at_price?.toString() || '');
    setQuantity(variant.quantity.toString());
    setIsActive(variant.is_active);
    setImages(variant.images || []);
    
    const optionEntries = Object.entries(variant.options || {});
    if (optionEntries.length > 0) {
      setOptionType(optionEntries[0][0]);
      setOptionValue(optionEntries[0][1]);
    }
    
    setDialogOpen(true);
  }

  function handleSave() {
    if (!name.trim()) return;

    const newVariant: ProductVariant = {
      id: editingIndex !== null ? variants[editingIndex].id : undefined,
      name: name.trim(),
      sku: sku.trim(),
      price: price ? parseFloat(price) : null,
      compare_at_price: compareAtPrice ? parseFloat(compareAtPrice) : null,
      quantity: parseInt(quantity) || 0,
      is_active: isActive,
      options: optionType && optionValue ? { [optionType]: optionValue } : {},
      images: images,
    };

    if (editingIndex !== null) {
      const updated = [...variants];
      updated[editingIndex] = newVariant;
      onChange(updated);
    } else {
      onChange([...variants, newVariant]);
    }

    setDialogOpen(false);
    resetForm();
  }

  function handleDelete(index: number) {
    if (!confirm('Delete this variant?')) return;
    onChange(variants.filter((_, i) => i !== index));
  }

  function getDisplayPrice(variant: ProductVariant) {
    return variant.price !== null ? `$${variant.price.toFixed(2)}` : `$${basePrice.toFixed(2)} (base)`;
  }

  async function handleImageUpload(file: File): Promise<string | null> {
    if (!store) return null;

    if (isLaravelAuthEnabled()) {
      if (!file.type.startsWith('image/') || file.size > 1_500_000) {
        toast({
          variant: 'destructive',
          title: 'Image too large',
          description: 'Use images under 1.5MB until merchant file storage is enabled.',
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
    const fileName = `${store.id}/variants/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('product-images')
      .upload(fileName, file);

    if (uploadError) {
      toast({ variant: 'destructive', title: 'Upload failed', description: uploadError.message });
      return null;
    }

    const { data: urlData } = supabase.storage
      .from('product-images')
      .getPublicUrl(fileName);

    return urlData.publicUrl;
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Package className="h-5 w-5" />
          Variants
        </CardTitle>
        <Button type="button" size="sm" onClick={openAddDialog}>
          <Plus className="h-4 w-4 mr-1" />
          Add Variant
        </Button>
      </CardHeader>
      <CardContent>
        {variants.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <p>No variants yet. Add variants for different sizes, colors, etc.</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12"></TableHead>
                <TableHead>Variant</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {variants.map((variant, idx) => (
                <TableRow key={idx}>
                  <TableCell>
                    {variant.images && variant.images.length > 0 ? (
                      <img 
                        src={variant.images[0]} 
                        alt={variant.name}
                        className="w-10 h-10 rounded object-cover"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded bg-muted flex items-center justify-center">
                        <ImageIcon className="h-4 w-4 text-muted-foreground" />
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="font-medium">{variant.name}</TableCell>
                  <TableCell className="text-muted-foreground">{variant.sku || '—'}</TableCell>
                  <TableCell>{getDisplayPrice(variant)}</TableCell>
                  <TableCell>{variant.quantity}</TableCell>
                  <TableCell>
                    <span className={`inline-flex px-2 py-1 text-xs rounded-full ${variant.is_active ? 'bg-success/20 text-success' : 'bg-muted text-muted-foreground'}`}>
                      {variant.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button type="button" variant="ghost" size="icon" onClick={() => openEditDialog(idx)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button type="button" variant="ghost" size="icon" onClick={() => handleDelete(idx)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
          <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingIndex !== null ? 'Edit Variant' : 'Add Variant'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              {/* Variant Images */}
              <div className="space-y-2">
                <Label>Variant Images</Label>
                <VariantImageUploader
                  images={images}
                  onChange={setImages}
                  onUpload={handleImageUpload}
                  maxImages={6}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="variantName">Variant Name *</Label>
                <Input 
                  id="variantName" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Small, Red, 32GB"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="optionType">Option Type</Label>
                  <Input 
                    id="optionType" 
                    value={optionType} 
                    onChange={(e) => setOptionType(e.target.value)}
                    placeholder="e.g., Size, Color"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="optionValue">Option Value</Label>
                  <Input 
                    id="optionValue" 
                    value={optionValue} 
                    onChange={(e) => setOptionValue(e.target.value)}
                    placeholder="e.g., Medium, Blue"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="variantSku">SKU</Label>
                <Input 
                  id="variantSku" 
                  value={sku} 
                  onChange={(e) => setSku(e.target.value)}
                  placeholder="SKU-VARIANT-001"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="variantPrice">Price (leave empty for base price)</Label>
                  <Input 
                    id="variantPrice" 
                    type="number"
                    step="0.01"
                    min="0"
                    value={price} 
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder={basePrice.toFixed(2)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="variantCompare">Compare at Price</Label>
                  <Input 
                    id="variantCompare" 
                    type="number"
                    step="0.01"
                    min="0"
                    value={compareAtPrice} 
                    onChange={(e) => setCompareAtPrice(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="variantQuantity">Quantity</Label>
                <Input 
                  id="variantQuantity" 
                  type="number"
                  min="0"
                  value={quantity} 
                  onChange={(e) => setQuantity(e.target.value)}
                />
              </div>

              <div className="flex items-center gap-3">
                <Switch id="variantActive" checked={isActive} onCheckedChange={setIsActive} />
                <Label htmlFor="variantActive">Active</Label>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => { setDialogOpen(false); resetForm(); }}>Cancel</Button>
              <Button type="button" onClick={handleSave}>{editingIndex !== null ? 'Update' : 'Add'}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
