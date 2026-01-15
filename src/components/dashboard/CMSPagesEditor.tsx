import { useState, useEffect, useRef } from 'react';
import { useStore } from '@/hooks/useStore';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Plus, Trash2, Edit, Eye, FileText, GripVertical, ExternalLink, Upload, Image, X } from 'lucide-react';
import { RichTextEditor } from '@/components/ui/rich-text-editor';

interface CMSPage {
  id: string;
  store_id: string;
  title: string;
  slug: string;
  content: string | null;
  meta_title: string | null;
  meta_description: string | null;
  is_published: boolean;
  show_in_footer: boolean;
  footer_section: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

const defaultPages = [
  { title: 'About Us', slug: 'about', footer_section: 'about', content: '<h2>About Our Store</h2><p>Welcome to our store! We are dedicated to providing you with the best products and shopping experience.</p>' },
  { title: 'Contact Us', slug: 'contact', footer_section: 'about', content: '<h2>Contact Us</h2><p>We\'d love to hear from you! Get in touch with our team.</p><p><strong>Email:</strong> support@store.com</p><p><strong>Phone:</strong> (555) 123-4567</p>' },
  { title: 'Privacy Policy', slug: 'privacy-policy', footer_section: 'legal', content: '<h2>Privacy Policy</h2><p>Your privacy is important to us. This policy outlines how we collect, use, and protect your information.</p>' },
  { title: 'Terms of Service', slug: 'terms-of-service', footer_section: 'legal', content: '<h2>Terms of Service</h2><p>By using our website, you agree to these terms and conditions.</p>' },
  { title: 'Shipping Information', slug: 'shipping', footer_section: 'support', content: '<h2>Shipping Information</h2><p>We offer fast and reliable shipping on all orders.</p>' },
  { title: 'Returns & Refunds', slug: 'returns', footer_section: 'support', content: '<h2>Returns & Refunds</h2><p>Not satisfied with your purchase? We offer hassle-free returns within 30 days.</p>' },
  { title: 'FAQ', slug: 'faq', footer_section: 'support', content: '<h2>Frequently Asked Questions</h2><p>Find answers to common questions about our products and services.</p>' },
];

export function CMSPagesEditor() {
  const { store } = useStore();
  const { toast } = useToast();
  const [pages, setPages] = useState<CMSPage[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingPage, setEditingPage] = useState<CMSPage | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (store) fetchPages();
  }, [store]);

  async function fetchPages() {
    if (!store) return;
    const { data, error } = await supabase
      .from('cms_pages')
      .select('*')
      .eq('store_id', store.id)
      .order('sort_order');

    if (error) {
      toast({ title: 'Error', description: 'Failed to fetch pages', variant: 'destructive' });
    } else {
      setPages(data || []);
    }
    setLoading(false);
  }

  async function createDefaultPages() {
    if (!store) return;
    setSaving(true);

    const pagesToCreate = defaultPages.map((page, index) => ({
      store_id: store.id,
      title: page.title,
      slug: page.slug,
      content: page.content,
      footer_section: page.footer_section,
      is_published: true,
      show_in_footer: true,
      sort_order: index,
    }));

    const { error } = await supabase
      .from('cms_pages')
      .insert(pagesToCreate);

    if (error) {
      toast({ title: 'Error', description: 'Failed to create default pages', variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: 'Default pages created' });
      fetchPages();
    }
    setSaving(false);
  }

  async function savePage(page: Partial<CMSPage>) {
    if (!store) return;
    setSaving(true);

    if (page.id) {
      // Update existing page
      const { error } = await supabase
        .from('cms_pages')
        .update({
          title: page.title,
          slug: page.slug,
          content: page.content,
          meta_title: page.meta_title,
          meta_description: page.meta_description,
          is_published: page.is_published,
          show_in_footer: page.show_in_footer,
          footer_section: page.footer_section,
        })
        .eq('id', page.id);

      if (error) {
        toast({ title: 'Error', description: 'Failed to update page', variant: 'destructive' });
      } else {
        toast({ title: 'Success', description: 'Page updated' });
        fetchPages();
      }
    } else {
      // Create new page
      const { error } = await supabase
        .from('cms_pages')
        .insert({
          store_id: store.id,
          title: page.title,
          slug: page.slug,
          content: page.content,
          meta_title: page.meta_title,
          meta_description: page.meta_description,
          is_published: page.is_published ?? true,
          show_in_footer: page.show_in_footer ?? true,
          footer_section: page.footer_section ?? 'about',
          sort_order: pages.length,
        });

      if (error) {
        toast({ title: 'Error', description: error.message, variant: 'destructive' });
      } else {
        toast({ title: 'Success', description: 'Page created' });
        fetchPages();
      }
    }

    setSaving(false);
    setIsDialogOpen(false);
    setEditingPage(null);
  }

  async function deletePage(id: string) {
    const { error } = await supabase
      .from('cms_pages')
      .delete()
      .eq('id', id);

    if (error) {
      toast({ title: 'Error', description: 'Failed to delete page', variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: 'Page deleted' });
      fetchPages();
    }
  }

  function openNewPage() {
    setEditingPage({
      id: '',
      store_id: store?.id || '',
      title: '',
      slug: '',
      content: '',
      meta_title: null,
      meta_description: null,
      is_published: true,
      show_in_footer: true,
      footer_section: 'about',
      sort_order: pages.length,
      created_at: '',
      updated_at: '',
    });
    setIsDialogOpen(true);
  }

  if (loading) {
    return <div className="flex items-center justify-center py-12">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">CMS Pages</h2>
          <p className="text-muted-foreground">Manage your store's content pages like About, Contact, and policies.</p>
        </div>
        <div className="flex gap-2">
          {pages.length === 0 && (
            <Button variant="outline" onClick={createDefaultPages} disabled={saving}>
              Create Default Pages
            </Button>
          )}
          <Button onClick={openNewPage}>
            <Plus className="h-4 w-4 mr-2" />
            Add Page
          </Button>
        </div>
      </div>

      {pages.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <FileText className="h-12 w-12 mx-auto text-muted-foreground/30 mb-4" />
            <h3 className="text-lg font-medium mb-2">No pages yet</h3>
            <p className="text-muted-foreground mb-4">Create content pages for your store footer and navigation.</p>
            <Button onClick={createDefaultPages} disabled={saving}>
              Create Default Pages
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {pages.map((page) => (
            <Card key={page.id} className="hover:shadow-md transition-shadow">
              <CardContent className="flex items-center justify-between p-4">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <FileText className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-medium">{page.title}</h3>
                    <p className="text-sm text-muted-foreground">/{page.slug}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span className={`px-2 py-1 rounded text-xs ${page.is_published ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                      {page.is_published ? 'Published' : 'Draft'}
                    </span>
                    {page.show_in_footer && (
                      <span className="px-2 py-1 rounded text-xs bg-blue-100 text-blue-700">
                        {page.footer_section}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => window.open(`/store/${store?.slug}/page/${page.slug}`, '_blank')}
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => { setEditingPage(page); setIsDialogOpen(true); }}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive hover:text-destructive"
                      onClick={() => deletePage(page.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Edit/Create Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingPage?.id ? 'Edit Page' : 'Create New Page'}</DialogTitle>
          </DialogHeader>
          {editingPage && store && (
            <PageEditor
              page={editingPage}
              onSave={savePage}
              onCancel={() => { setIsDialogOpen(false); setEditingPage(null); }}
              saving={saving}
              storeId={store.id}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

interface PageEditorProps {
  page: CMSPage;
  onSave: (page: Partial<CMSPage>) => void;
  onCancel: () => void;
  saving: boolean;
  storeId: string;
}

function PageEditor({ page, onSave, onCancel, saving, storeId }: PageEditorProps) {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    id: page.id,
    title: page.title,
    slug: page.slug,
    content: page.content || '',
    meta_title: page.meta_title || '',
    meta_description: page.meta_description || '',
    is_published: page.is_published,
    show_in_footer: page.show_in_footer,
    footer_section: page.footer_section || 'about',
  });

  const handleTitleChange = (title: string) => {
    setFormData(prev => ({
      ...prev,
      title,
      slug: prev.slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({ title: 'Error', description: 'Please select an image file', variant: 'destructive' });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({ title: 'Error', description: 'Image size must be less than 5MB', variant: 'destructive' });
      return;
    }

    setUploadingImage(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${storeId}/cms/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('product-images')
        .getPublicUrl(fileName);

      setUploadedImages(prev => [...prev, publicUrl]);
      
      // Insert image into content
      const imageHtml = `<img src="${publicUrl}" alt="${file.name}" style="max-width: 100%; height: auto; margin: 16px 0;" />`;
      setFormData(prev => ({
        ...prev,
        content: prev.content + imageHtml
      }));

      toast({ title: 'Image uploaded', description: 'Image added to page content' });
    } catch (error: any) {
      toast({ title: 'Upload failed', description: error.message, variant: 'destructive' });
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const copyImageUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    toast({ title: 'Copied', description: 'Image URL copied to clipboard' });
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label>Page Title</Label>
          <Input
            value={formData.title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="About Us"
          />
        </div>
        <div className="space-y-2">
          <Label>URL Slug</Label>
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground text-sm">/page/</span>
            <Input
              value={formData.slug}
              onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))}
              placeholder="about-us"
            />
          </div>
        </div>
      </div>

      {/* Image Upload */}
      <div className="space-y-2">
        <Label>Add Images</Label>
        <div className="border border-dashed rounded-lg p-4">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />
          <div className="flex items-center gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingImage}
            >
              <Upload className="h-4 w-4 mr-2" />
              {uploadingImage ? 'Uploading...' : 'Upload Image'}
            </Button>
            <p className="text-sm text-muted-foreground">
              Upload images to add them to your page content (max 5MB)
            </p>
          </div>
          {uploadedImages.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {uploadedImages.map((url, idx) => (
                <div key={idx} className="relative group">
                  <img src={url} alt="" className="h-16 w-16 object-cover rounded border" />
                  <button
                    type="button"
                    onClick={() => copyImageUrl(url)}
                    className="absolute inset-0 bg-black/50 text-white text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded"
                  >
                    Copy URL
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Page Content</Label>
        <RichTextEditor
          value={formData.content}
          onChange={(content) => setFormData(prev => ({ ...prev, content }))}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label>Meta Title (SEO)</Label>
          <Input
            value={formData.meta_title}
            onChange={(e) => setFormData(prev => ({ ...prev, meta_title: e.target.value }))}
            placeholder="Page title for search engines"
          />
        </div>
        <div className="space-y-2">
          <Label>Meta Description (SEO)</Label>
          <Input
            value={formData.meta_description}
            onChange={(e) => setFormData(prev => ({ ...prev, meta_description: e.target.value }))}
            placeholder="Brief description for search engines"
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="flex items-center justify-between p-4 border rounded-lg">
          <div>
            <Label>Published</Label>
            <p className="text-xs text-muted-foreground">Make page visible</p>
          </div>
          <Switch
            checked={formData.is_published}
            onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_published: checked }))}
          />
        </div>
        <div className="flex items-center justify-between p-4 border rounded-lg">
          <div>
            <Label>Show in Footer</Label>
            <p className="text-xs text-muted-foreground">Display in footer links</p>
          </div>
          <Switch
            checked={formData.show_in_footer}
            onCheckedChange={(checked) => setFormData(prev => ({ ...prev, show_in_footer: checked }))}
          />
        </div>
        <div className="space-y-2 p-4 border rounded-lg">
          <Label>Footer Section</Label>
          <Select
            value={formData.footer_section}
            onValueChange={(value) => setFormData(prev => ({ ...prev, footer_section: value }))}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="about">About</SelectItem>
              <SelectItem value="support">Help & Support</SelectItem>
              <SelectItem value="legal">Legal</SelectItem>
              <SelectItem value="shop">Shop</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t">
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button onClick={() => onSave(formData)} disabled={saving}>
          {saving ? 'Saving...' : 'Save Page'}
        </Button>
      </div>
    </div>
  );
}
