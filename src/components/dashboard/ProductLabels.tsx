import { useState, useEffect, useRef } from 'react';
import { useStore } from '@/hooks/useStore';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';
import { Plus, Pencil, Trash2, Loader2, Tag, Upload, Image as ImageIcon, Search } from 'lucide-react';

interface ProductLabel {
  id: string;
  name: string;
  color: string;
  background_color: string;
  is_active: boolean;
  label_type: 'color' | 'image';
  image_url: string | null;
}

const presetColors = [
  { color: '#dc2626', bg: '#fef2f2', name: 'Red' },
  { color: '#ea580c', bg: '#fff7ed', name: 'Orange' },
  { color: '#ca8a04', bg: '#fefce8', name: 'Yellow' },
  { color: '#16a34a', bg: '#f0fdf4', name: 'Green' },
  { color: '#0891b2', bg: '#ecfeff', name: 'Cyan' },
  { color: '#2563eb', bg: '#eff6ff', name: 'Blue' },
  { color: '#7c3aed', bg: '#f5f3ff', name: 'Purple' },
  { color: '#db2777', bg: '#fdf2f8', name: 'Pink' },
];

export function ProductLabels() {
  const { store } = useStore();
  const { toast } = useToast();
  const [labels, setLabels] = useState<ProductLabel[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingLabel, setEditingLabel] = useState<ProductLabel | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [form, setForm] = useState({
    name: '',
    color: '#dc2626',
    background_color: '#fef2f2',
    is_active: true,
    label_type: 'color' as 'color' | 'image',
    image_url: '',
  });

  useEffect(() => {
    if (store) fetchLabels();
  }, [store]);

  async function fetchLabels() {
    if (!store) return;
    setLoading(true);
    const { data } = await supabase
      .from('product_labels')
      .select('*')
      .eq('store_id', store.id)
      .order('name');
    setLabels((data || []).map(l => ({
      ...l,
      label_type: (l.label_type as 'color' | 'image') || 'color',
      image_url: l.image_url || null,
    })));
    setLoading(false);
  }

  function resetForm() {
    setForm({ name: '', color: '#dc2626', background_color: '#fef2f2', is_active: true, label_type: 'color', image_url: '' });
    setEditingLabel(null);
  }

  function openEdit(label: ProductLabel) {
    setEditingLabel(label);
    setForm({
      name: label.name,
      color: label.color,
      background_color: label.background_color,
      is_active: label.is_active,
      label_type: label.label_type || 'color',
      image_url: label.image_url || '',
    });
    setDialogOpen(true);
  }

  function selectPreset(preset: typeof presetColors[0]) {
    setForm({ ...form, color: preset.color, background_color: preset.bg });
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !store) return;

    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${store.id}/labels/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from('product-images')
        .getPublicUrl(fileName);

      setForm({ ...form, image_url: urlData.publicUrl });
      toast({ title: 'Image uploaded' });
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Upload failed', description: error.message });
    } finally {
      setUploading(false);
    }
  }

  async function handleSave() {
    if (!store || !form.name.trim()) {
      toast({ variant: 'destructive', title: 'Label name is required' });
      return;
    }

    if (form.label_type === 'image' && !form.image_url) {
      toast({ variant: 'destructive', title: 'Please upload an image for image-type label' });
      return;
    }

    setSaving(true);
    const data = {
      store_id: store.id,
      name: form.name.trim(),
      color: form.color,
      background_color: form.background_color,
      is_active: form.is_active,
      label_type: form.label_type,
      image_url: form.label_type === 'image' ? form.image_url : null,
    };

    let error;
    if (editingLabel) {
      ({ error } = await supabase.from('product_labels').update(data).eq('id', editingLabel.id));
    } else {
      ({ error } = await supabase.from('product_labels').insert(data));
    }

    if (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } else {
      toast({ title: editingLabel ? 'Label updated' : 'Label created' });
      setDialogOpen(false);
      resetForm();
      fetchLabels();
    }
    setSaving(false);
  }

  async function confirmDelete() {
    if (!deletingId) return;
    const { error } = await supabase.from('product_labels').delete().eq('id', deletingId);
    if (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } else {
      toast({ title: 'Label deleted' });
      fetchLabels();
    }
    setDeleteDialogOpen(false);
    setDeletingId(null);
  }

  async function toggleActive(label: ProductLabel) {
    await supabase.from('product_labels').update({ is_active: !label.is_active }).eq('id', label.id);
    fetchLabels();
  }

  const filteredLabels = labels.filter(l =>
    l.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activeCount = labels.filter(l => l.is_active).length;
  const imageCount = labels.filter(l => l.label_type === 'image').length;

  if (loading) {
    return <div className="flex justify-center p-8"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Product Labels</h2>
          <p className="text-muted-foreground">Create labels like "New", "Sale", "Best Seller" to highlight products</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button><Plus className="mr-2 h-4 w-4" />Add Label</Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>{editingLabel ? 'Edit Label' : 'Create Label'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Label Name *</Label>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. New, Sale, Best Seller" />
              </div>

              <div className="space-y-2">
                <Label>Label Type</Label>
                <RadioGroup value={form.label_type} onValueChange={(v) => setForm({ ...form, label_type: v as 'color' | 'image' })}>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <RadioGroupItem value="color" />
                      <span>Color Badge</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <RadioGroupItem value="image" />
                      <span>Image Badge</span>
                    </label>
                  </div>
                </RadioGroup>
              </div>

              <div className="space-y-2">
                <Label>Preview</Label>
                <div className="p-4 bg-muted rounded-lg flex items-center justify-center">
                  {form.label_type === 'image' && form.image_url ? (
                    <img src={form.image_url} alt={form.name || 'Label'} className="h-8 object-contain" />
                  ) : (
                    <span 
                      className="px-3 py-1 rounded-full text-sm font-medium"
                      style={{ color: form.color, backgroundColor: form.background_color }}
                    >
                      {form.name || 'Label'}
                    </span>
                  )}
                </div>
              </div>

              {form.label_type === 'color' ? (
                <>
                  <div className="space-y-2">
                    <Label>Color Presets</Label>
                    <div className="flex flex-wrap gap-2">
                      {presetColors.map((preset) => (
                        <button
                          key={preset.name}
                          onClick={() => selectPreset(preset)}
                          className={`w-8 h-8 rounded-full border-2 transition-all ${
                            form.color === preset.color ? 'border-foreground scale-110' : 'border-transparent'
                          }`}
                          style={{ backgroundColor: preset.color }}
                          title={preset.name}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Text Color</Label>
                      <div className="flex gap-2">
                        <Input type="color" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} className="w-12 h-10 p-1 cursor-pointer" />
                        <Input value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} className="flex-1 font-mono text-sm" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Background Color</Label>
                      <div className="flex gap-2">
                        <Input type="color" value={form.background_color} onChange={(e) => setForm({ ...form, background_color: e.target.value })} className="w-12 h-10 p-1 cursor-pointer" />
                        <Input value={form.background_color} onChange={(e) => setForm({ ...form, background_color: e.target.value })} className="flex-1 font-mono text-sm" />
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="space-y-2">
                  <Label>Label Image</Label>
                  <div className="flex gap-2">
                    <Input 
                      value={form.image_url} 
                      onChange={(e) => setForm({ ...form, image_url: e.target.value })} 
                      placeholder="Image URL"
                      className="flex-1"
                    />
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                    >
                      {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                    </Button>
                  </div>
                  {form.image_url && (
                    <div className="relative rounded-lg overflow-hidden border h-20 w-full flex items-center justify-center bg-muted">
                      <img src={form.image_url} alt="Preview" className="h-full object-contain" />
                      <Button
                        variant="destructive"
                        size="icon"
                        className="absolute top-1 right-1 h-6 w-6"
                        onClick={() => setForm({ ...form, image_url: '' })}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground">Recommended: PNG with transparency, max 100px height</p>
                </div>
              )}

              <div className="flex items-center justify-between">
                <Label>Active</Label>
                <Switch checked={form.is_active} onCheckedChange={(v) => setForm({ ...form, is_active: v })} />
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => { setDialogOpen(false); resetForm(); }}>Cancel</Button>
                <Button onClick={handleSave} disabled={saving}>
                  {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {editingLabel ? 'Update' : 'Create'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center">
              <Tag className="h-6 w-6 text-muted-foreground" />
            </div>
            <div>
              <p className="text-2xl font-bold">{labels.length}</p>
              <p className="text-sm text-muted-foreground">Total Labels</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center">
              <Tag className="h-6 w-6 text-muted-foreground" />
            </div>
            <div>
              <p className="text-2xl font-bold">{activeCount}</p>
              <p className="text-sm text-muted-foreground">Active Labels</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center">
              <ImageIcon className="h-6 w-6 text-muted-foreground" />
            </div>
            <div>
              <p className="text-2xl font-bold">{imageCount}</p>
              <p className="text-sm text-muted-foreground">Image Labels</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search labels..."
          className="pl-10"
        />
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredLabels.length === 0 ? (
          <Card className="col-span-full">
            <CardContent className="py-12 text-center text-muted-foreground">
              <Tag className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
              <p>{labels.length === 0 ? 'No labels yet. Create one to get started.' : 'No labels match your search.'}</p>
            </CardContent>
          </Card>
        ) : (
          filteredLabels.map(label => (
            <Card key={label.id} className={!label.is_active ? 'opacity-50' : ''}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  {label.label_type === 'image' && label.image_url ? (
                    <img src={label.image_url} alt={label.name} className="h-6 object-contain" />
                  ) : (
                    <span 
                      className="px-3 py-1 rounded-full text-sm font-medium"
                      style={{ color: label.color, backgroundColor: label.background_color }}
                    >
                      {label.name}
                    </span>
                  )}
                  <Switch checked={label.is_active} onCheckedChange={() => toggleActive(label)} />
                </div>
                <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
                  {label.label_type === 'image' ? <ImageIcon className="h-3 w-3" /> : <Tag className="h-3 w-3" />}
                  {label.label_type === 'image' ? 'Image badge' : 'Color badge'}
                </p>
                <div className="flex gap-1 mt-3">
                  <Button variant="ghost" size="sm" onClick={() => openEdit(label)}>
                    <Pencil className="h-3 w-3 mr-1" />Edit
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="text-destructive hover:text-destructive" 
                    onClick={() => { setDeletingId(label.id); setDeleteDialogOpen(true); }}
                  >
                    <Trash2 className="h-3 w-3 mr-1" />Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Label?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The label will be permanently deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}