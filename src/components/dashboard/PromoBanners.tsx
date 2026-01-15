import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useStore } from '@/hooks/useStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Plus, Trash2, Edit2, Image, ArrowUp, ArrowDown, Search, Calendar, Layers } from 'lucide-react';
import { format } from 'date-fns';

interface PromoBanner {
  id: string;
  store_id: string;
  title: string;
  subtitle: string | null;
  image_url: string | null;
  link_url: string | null;
  link_text: string | null;
  background_color: string;
  text_color: string;
  is_active: boolean;
  sort_order: number;
  starts_at: string | null;
  ends_at: string | null;
  created_at: string;
}

export function PromoBanners() {
  const { store } = useStore();
  const { toast } = useToast();
  const [banners, setBanners] = useState<PromoBanner[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<PromoBanner | null>(null);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [linkText, setLinkText] = useState('');
  const [backgroundColor, setBackgroundColor] = useState('#000000');
  const [textColor, setTextColor] = useState('#ffffff');
  const [startsAt, setStartsAt] = useState('');
  const [endsAt, setEndsAt] = useState('');

  useEffect(() => {
    if (store) fetchBanners();
  }, [store]);

  async function fetchBanners() {
    if (!store) return;
    
    const { data, error } = await supabase
      .from('promo_banners')
      .select('*')
      .eq('store_id', store.id)
      .order('sort_order', { ascending: true });

    if (!error && data) {
      setBanners(data);
    }
    setLoading(false);
  }

  function resetForm() {
    setTitle('');
    setSubtitle('');
    setImageUrl('');
    setLinkUrl('');
    setLinkText('');
    setBackgroundColor('#000000');
    setTextColor('#ffffff');
    setStartsAt('');
    setEndsAt('');
    setEditingBanner(null);
  }

  function openDialog(banner?: PromoBanner) {
    if (banner) {
      setEditingBanner(banner);
      setTitle(banner.title);
      setSubtitle(banner.subtitle || '');
      setImageUrl(banner.image_url || '');
      setLinkUrl(banner.link_url || '');
      setLinkText(banner.link_text || '');
      setBackgroundColor(banner.background_color);
      setTextColor(banner.text_color);
      setStartsAt(banner.starts_at ? banner.starts_at.split('T')[0] : '');
      setEndsAt(banner.ends_at ? banner.ends_at.split('T')[0] : '');
    } else {
      resetForm();
    }
    setDialogOpen(true);
  }

  async function handleSave() {
    if (!store || !title.trim()) {
      toast({ title: 'Error', description: 'Title is required', variant: 'destructive' });
      return;
    }

    setSaving(true);

    const bannerData = {
      store_id: store.id,
      title: title.trim(),
      subtitle: subtitle.trim() || null,
      image_url: imageUrl.trim() || null,
      link_url: linkUrl.trim() || null,
      link_text: linkText.trim() || null,
      background_color: backgroundColor,
      text_color: textColor,
      starts_at: startsAt || null,
      ends_at: endsAt || null,
    };

    if (editingBanner) {
      const { error } = await supabase
        .from('promo_banners')
        .update(bannerData)
        .eq('id', editingBanner.id);

      if (error) {
        toast({ title: 'Error', description: 'Failed to update banner', variant: 'destructive' });
      } else {
        toast({ title: 'Banner updated!' });
        setDialogOpen(false);
        fetchBanners();
      }
    } else {
      const { error } = await supabase
        .from('promo_banners')
        .insert({ ...bannerData, sort_order: banners.length });

      if (error) {
        toast({ title: 'Error', description: 'Failed to create banner', variant: 'destructive' });
      } else {
        toast({ title: 'Banner created!' });
        setDialogOpen(false);
        fetchBanners();
      }
    }

    setSaving(false);
  }

  async function confirmDelete() {
    if (!deletingId) return;
    const { error } = await supabase.from('promo_banners').delete().eq('id', deletingId);
    if (error) {
      toast({ title: 'Error', description: 'Failed to delete banner', variant: 'destructive' });
    } else {
      toast({ title: 'Banner deleted!' });
      fetchBanners();
    }
    setDeleteDialogOpen(false);
    setDeletingId(null);
  }

  async function toggleActive(id: string, isActive: boolean) {
    const { error } = await supabase
      .from('promo_banners')
      .update({ is_active: !isActive })
      .eq('id', id);

    if (!error) fetchBanners();
  }

  async function moveOrder(id: string, direction: 'up' | 'down') {
    const index = banners.findIndex(b => b.id === id);
    if (index === -1) return;
    
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= banners.length) return;

    const updates = [
      { id: banners[index].id, sort_order: newIndex },
      { id: banners[newIndex].id, sort_order: index },
    ];

    for (const update of updates) {
      await supabase.from('promo_banners').update({ sort_order: update.sort_order }).eq('id', update.id);
    }

    fetchBanners();
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !store) return;

    const fileExt = file.name.split('.').pop();
    const fileName = `${store.id}/promo-${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('product-images')
      .upload(fileName, file);

    if (uploadError) {
      toast({ title: 'Error', description: 'Failed to upload image', variant: 'destructive' });
      return;
    }

    const { data: { publicUrl } } = supabase.storage
      .from('product-images')
      .getPublicUrl(fileName);

    setImageUrl(publicUrl);
  }

  const filteredBanners = banners.filter(b =>
    b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (b.subtitle?.toLowerCase() || '').includes(searchQuery.toLowerCase())
  );

  const activeCount = banners.filter(b => b.is_active).length;
  const scheduledCount = banners.filter(b => b.starts_at || b.ends_at).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Promotional Banners</h2>
          <p className="text-muted-foreground">Manage carousel banners shown on your storefront</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button onClick={() => openDialog()}>
              <Plus className="h-4 w-4 mr-2" />
              Add Banner
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingBanner ? 'Edit Banner' : 'Create Banner'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2 col-span-2">
                  <Label>Title *</Label>
                  <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Summer Sale!" />
                </div>
                <div className="space-y-2 col-span-2">
                  <Label>Subtitle</Label>
                  <Input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} placeholder="Up to 50% off" />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Banner Image</Label>
                <div className="flex gap-2">
                  <Input type="file" accept="image/*" onChange={handleImageUpload} className="flex-1" />
                </div>
                {imageUrl && (
                  <div className="h-32 rounded-lg overflow-hidden bg-muted">
                    <img src={imageUrl} alt="Preview" className="h-full w-full object-cover" />
                  </div>
                )}
                <Input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="Or enter image URL" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Background Color</Label>
                  <div className="flex gap-2">
                    <Input type="color" value={backgroundColor} onChange={(e) => setBackgroundColor(e.target.value)} className="w-16 h-10 p-1" />
                    <Input value={backgroundColor} onChange={(e) => setBackgroundColor(e.target.value)} className="font-mono text-sm" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Text Color</Label>
                  <div className="flex gap-2">
                    <Input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)} className="w-16 h-10 p-1" />
                    <Input value={textColor} onChange={(e) => setTextColor(e.target.value)} className="font-mono text-sm" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Link URL</Label>
                  <Input value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} placeholder="/products?sale=true" />
                </div>
                <div className="space-y-2">
                  <Label>Link Text</Label>
                  <Input value={linkText} onChange={(e) => setLinkText(e.target.value)} placeholder="Shop Now" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="flex items-center gap-1"><Calendar className="h-3 w-3" />Start Date</Label>
                  <Input type="date" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-1"><Calendar className="h-3 w-3" />End Date</Label>
                  <Input type="date" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} />
                </div>
              </div>

              {/* Preview */}
              <div className="space-y-2">
                <Label>Preview</Label>
                <div 
                  className="h-24 rounded-lg flex items-center justify-center relative overflow-hidden"
                  style={{ backgroundColor, color: textColor }}
                >
                  {imageUrl && (
                    <img src={imageUrl} alt="" className="absolute inset-0 w-full h-full object-cover opacity-50" />
                  )}
                  <div className="relative z-10 text-center">
                    <p className="font-bold text-lg">{title || 'Banner Title'}</p>
                    {subtitle && <p className="text-sm opacity-80">{subtitle}</p>}
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => { setDialogOpen(false); resetForm(); }}>Cancel</Button>
                <Button onClick={handleSave} disabled={saving}>
                  {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  {editingBanner ? 'Update' : 'Create'}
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
              <Layers className="h-6 w-6 text-muted-foreground" />
            </div>
            <div>
              <p className="text-2xl font-bold">{banners.length}</p>
              <p className="text-sm text-muted-foreground">Total Banners</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center">
              <Image className="h-6 w-6 text-muted-foreground" />
            </div>
            <div>
              <p className="text-2xl font-bold">{activeCount}</p>
              <p className="text-sm text-muted-foreground">Active Banners</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center">
              <Calendar className="h-6 w-6 text-muted-foreground" />
            </div>
            <div>
              <p className="text-2xl font-bold">{scheduledCount}</p>
              <p className="text-sm text-muted-foreground">Scheduled</p>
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
          placeholder="Search banners..."
          className="pl-10"
        />
      </div>

      {banners.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Image className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="font-semibold text-lg mb-2">No banners yet</h3>
            <p className="text-muted-foreground text-center mb-4">
              Create promotional banners to showcase sales, new arrivals, and special offers.
            </p>
            <Button onClick={() => openDialog()}>
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Banner
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredBanners.map((banner, index) => (
            <Card key={banner.id} className={banner.is_active ? '' : 'opacity-60'}>
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  {/* Preview */}
                  <div 
                    className="h-16 w-28 rounded-lg flex items-center justify-center relative overflow-hidden flex-shrink-0"
                    style={{ backgroundColor: banner.background_color, color: banner.text_color }}
                  >
                    {banner.image_url && (
                      <img src={banner.image_url} alt="" className="absolute inset-0 w-full h-full object-cover opacity-50" />
                    )}
                    <p className="relative z-10 text-xs font-medium text-center px-1 truncate">{banner.title}</p>
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold truncate">{banner.title}</h4>
                    {banner.subtitle && <p className="text-sm text-muted-foreground truncate">{banner.subtitle}</p>}
                    <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                      {banner.starts_at && <span>From: {format(new Date(banner.starts_at), 'MMM d')}</span>}
                      {banner.ends_at && <span>To: {format(new Date(banner.ends_at), 'MMM d')}</span>}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <div className="flex flex-col">
                      <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => moveOrder(banner.id, 'up')} disabled={index === 0}>
                        <ArrowUp className="h-3 w-3" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => moveOrder(banner.id, 'down')} disabled={index === banners.length - 1}>
                        <ArrowDown className="h-3 w-3" />
                      </Button>
                    </div>
                    <Switch checked={banner.is_active} onCheckedChange={() => toggleActive(banner.id, banner.is_active)} />
                    <Button variant="ghost" size="icon" onClick={() => openDialog(banner)}>
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => { setDeletingId(banner.id); setDeleteDialogOpen(true); }}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Banner?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The banner will be permanently deleted.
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