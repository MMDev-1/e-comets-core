// Page Management Panel for PageBuilder with SEO Settings
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { cn } from '@/lib/utils';
import {
  FileText, Plus, MoreVertical, Trash2, Copy, 
  Home, Info, Phone, FileQuestion, Pencil, Check, Globe,
  Search, Image
} from 'lucide-react';

export interface PageSEO {
  metaTitle: string;
  metaDescription: string;
  ogImage: string;
}

export interface CustomPage {
  id: string;
  name: string;
  slug: string;
  type: 'system' | 'custom';
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
  seo?: PageSEO;
}

const defaultPages: CustomPage[] = [
  { id: 'homepage', name: 'Homepage', slug: '', type: 'system', isPublished: true, createdAt: '', updatedAt: '' },
  { id: 'about', name: 'About Us', slug: 'about', type: 'system', isPublished: false, createdAt: '', updatedAt: '' },
  { id: 'contact', name: 'Contact', slug: 'contact', type: 'system', isPublished: false, createdAt: '', updatedAt: '' },
  { id: 'faq', name: 'FAQ', slug: 'faq', type: 'system', isPublished: false, createdAt: '', updatedAt: '' },
];

const pageIcons: Record<string, React.FC<{ className?: string }>> = {
  homepage: Home,
  about: Info,
  contact: Phone,
  faq: FileQuestion,
};

interface PageManagerProps {
  pages: CustomPage[];
  currentPageId: string;
  onSelectPage: (pageId: string) => void;
  onCreatePage: (page: Omit<CustomPage, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdatePage: (pageId: string, updates: Partial<CustomPage>) => void;
  onDeletePage: (pageId: string) => void;
  onDuplicatePage: (pageId: string) => void;
  onOpenMediaPicker?: (callback: (url: string) => void) => void;
}

export function PageManager({
  pages,
  currentPageId,
  onSelectPage,
  onCreatePage,
  onUpdatePage,
  onDeletePage,
  onDuplicatePage,
  onOpenMediaPicker,
}: PageManagerProps) {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editingPage, setEditingPage] = useState<CustomPage | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [newPageName, setNewPageName] = useState('');
  const [newPageSlug, setNewPageSlug] = useState('');
  const [editTab, setEditTab] = useState('details');

  const allPages = [...defaultPages.filter(dp => !pages.find(p => p.id === dp.id)), ...pages];

  const handleCreatePage = () => {
    if (!newPageName.trim()) return;
    
    const slug = newPageSlug.trim() || newPageName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    
    onCreatePage({
      name: newPageName.trim(),
      slug,
      type: 'custom',
      isPublished: false,
    });
    
    setNewPageName('');
    setNewPageSlug('');
    setCreateDialogOpen(false);
  };

  const handleUpdatePage = () => {
    if (!editingPage) return;
    
    onUpdatePage(editingPage.id, {
      name: editingPage.name,
      slug: editingPage.slug,
      seo: editingPage.seo,
    });
    
    setEditingPage(null);
  };

  const generateSlug = (name: string) => {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  };

  const handleSelectOgImage = () => {
    if (onOpenMediaPicker && editingPage) {
      onOpenMediaPicker((url) => {
        setEditingPage({
          ...editingPage,
          seo: { ...(editingPage.seo || { metaTitle: '', metaDescription: '', ogImage: '' }), ogImage: url }
        });
      });
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between p-4 border-b">
        <div>
          <h3 className="font-semibold flex items-center gap-2">
            <Globe className="h-4 w-4" />
            Pages
          </h3>
          <p className="text-xs text-muted-foreground">{allPages.length} pages</p>
        </div>
        <Button size="sm" onClick={() => setCreateDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-1" />
          New Page
        </Button>
      </div>
      
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-2">
          {allPages.map((page) => {
            const Icon = pageIcons[page.id] || FileText;
            const isActive = currentPageId === page.id;
            const isFromPages = pages.find(p => p.id === page.id);
            
            return (
              <div
                key={page.id}
                className={cn(
                  "group flex items-center gap-3 p-3 rounded-lg border transition-all cursor-pointer",
                  isActive 
                    ? "bg-primary/10 border-primary ring-1 ring-primary" 
                    : "hover:bg-muted/50 border-transparent hover:border-border"
                )}
                onClick={() => onSelectPage(page.id)}
              >
                <div className={cn(
                  "p-2 rounded transition-colors",
                  isActive ? "bg-primary text-primary-foreground" : "bg-muted"
                )}>
                  <Icon className="h-4 w-4" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-sm truncate">{page.name}</p>
                    {page.type === 'system' && !isFromPages && (
                      <Badge variant="outline" className="text-[10px] px-1 py-0">
                        Default
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    /{page.slug || '(homepage)'}
                  </p>
                </div>
                
                <div className="flex items-center gap-2">
                  {isFromPages && (
                    <Badge 
                      variant={page.isPublished ? "default" : "secondary"} 
                      className="text-[10px]"
                    >
                      {page.isPublished ? 'Live' : 'Draft'}
                    </Badge>
                  )}
                  
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button 
                        className="p-1.5 rounded hover:bg-muted opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <MoreVertical className="h-4 w-4" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem 
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingPage(isFromPages || page);
                          setEditTab('details');
                        }}
                      >
                        <Pencil className="h-4 w-4 mr-2" />
                        Edit Details
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingPage(isFromPages || page);
                          setEditTab('seo');
                        }}
                      >
                        <Search className="h-4 w-4 mr-2" />
                        SEO Settings
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={(e) => {
                          e.stopPropagation();
                          onDuplicatePage(page.id);
                        }}
                      >
                        <Copy className="h-4 w-4 mr-2" />
                        Duplicate
                      </DropdownMenuItem>
                      {isFromPages && (
                        <DropdownMenuItem 
                          onClick={(e) => {
                            e.stopPropagation();
                            onUpdatePage(page.id, { isPublished: !page.isPublished });
                          }}
                        >
                          <Check className="h-4 w-4 mr-2" />
                          {page.isPublished ? 'Unpublish' : 'Publish'}
                        </DropdownMenuItem>
                      )}
                      {page.type === 'custom' && (
                        <>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeleteConfirmId(page.id);
                            }}
                            className="text-destructive"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            );
          })}
        </div>
      </ScrollArea>

      {/* Create Page Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Page</DialogTitle>
            <DialogDescription>
              Add a new page to your store. You can customize its content using the page builder.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Page Name</Label>
              <Input
                value={newPageName}
                onChange={(e) => {
                  setNewPageName(e.target.value);
                  if (!newPageSlug) {
                    setNewPageSlug(generateSlug(e.target.value));
                  }
                }}
                placeholder="e.g., About Us, Our Story, FAQ"
              />
            </div>
            <div className="space-y-2">
              <Label>URL Slug</Label>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">/</span>
                <Input
                  value={newPageSlug}
                  onChange={(e) => setNewPageSlug(generateSlug(e.target.value))}
                  placeholder="about-us"
                  className="flex-1"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                This will be the URL path for your page
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreatePage} disabled={!newPageName.trim()}>
              <Plus className="h-4 w-4 mr-2" />
              Create Page
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Page Dialog with SEO */}
      <Dialog open={!!editingPage} onOpenChange={(open) => !open && setEditingPage(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Page</DialogTitle>
            <DialogDescription>
              Update page details and SEO settings.
            </DialogDescription>
          </DialogHeader>
          {editingPage && (
            <Tabs value={editTab} onValueChange={setEditTab}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="details">Details</TabsTrigger>
                <TabsTrigger value="seo">SEO</TabsTrigger>
              </TabsList>
              
              <TabsContent value="details" className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Page Name</Label>
                  <Input
                    value={editingPage.name}
                    onChange={(e) => setEditingPage({ ...editingPage, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>URL Slug</Label>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">/</span>
                    <Input
                      value={editingPage.slug}
                      onChange={(e) => setEditingPage({ ...editingPage, slug: generateSlug(e.target.value) })}
                      className="flex-1"
                      disabled={editingPage.id === 'homepage'}
                    />
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="seo" className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Meta Title</Label>
                  <Input
                    value={editingPage.seo?.metaTitle || ''}
                    onChange={(e) => setEditingPage({
                      ...editingPage,
                      seo: { ...(editingPage.seo || { metaTitle: '', metaDescription: '', ogImage: '' }), metaTitle: e.target.value }
                    })}
                    placeholder="Page title for search engines"
                  />
                  <p className="text-xs text-muted-foreground">
                    {(editingPage.seo?.metaTitle || '').length}/60 characters
                  </p>
                </div>
                <div className="space-y-2">
                  <Label>Meta Description</Label>
                  <Textarea
                    value={editingPage.seo?.metaDescription || ''}
                    onChange={(e) => setEditingPage({
                      ...editingPage,
                      seo: { ...(editingPage.seo || { metaTitle: '', metaDescription: '', ogImage: '' }), metaDescription: e.target.value }
                    })}
                    placeholder="Brief description for search results"
                    rows={3}
                  />
                  <p className="text-xs text-muted-foreground">
                    {(editingPage.seo?.metaDescription || '').length}/160 characters
                  </p>
                </div>
                <div className="space-y-2">
                  <Label>OG Image</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      value={editingPage.seo?.ogImage || ''}
                      onChange={(e) => setEditingPage({
                        ...editingPage,
                        seo: { ...(editingPage.seo || { metaTitle: '', metaDescription: '', ogImage: '' }), ogImage: e.target.value }
                      })}
                      placeholder="Image URL for social sharing"
                      className="flex-1"
                    />
                    {onOpenMediaPicker && (
                      <Button 
                        type="button" 
                        variant="outline" 
                        size="icon"
                        onClick={handleSelectOgImage}
                      >
                        <Image className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                  {editingPage.seo?.ogImage && (
                    <div className="mt-2 rounded border overflow-hidden">
                      <img 
                        src={editingPage.seo.ogImage} 
                        alt="OG Preview" 
                        className="w-full h-32 object-cover"
                      />
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingPage(null)}>
              Cancel
            </Button>
            <Button onClick={handleUpdatePage}>
              <Check className="h-4 w-4 mr-2" />
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteConfirmId} onOpenChange={(open) => !open && setDeleteConfirmId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Page?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The page and all its sections will be permanently deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => {
                if (deleteConfirmId) {
                  onDeletePage(deleteConfirmId);
                  setDeleteConfirmId(null);
                }
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export { defaultPages };
