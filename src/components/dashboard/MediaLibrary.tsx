// Media Library Component for PageBuilder
import { useState, useCallback, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { cn } from '@/lib/utils';
import {
  Image, Upload, Search, Trash2, Copy, Check,
  X, FolderOpen, Grid3X3, List, ExternalLink,
  FileImage, Film, File, Loader2
} from 'lucide-react';

export interface MediaItem {
  id: string;
  name: string;
  url: string;
  type: 'image' | 'video' | 'file';
  size: number;
  createdAt: string;
  folder?: string;
}

interface MediaLibraryProps {
  storeId: string;
  media: MediaItem[];
  onUpload: (files: File[]) => Promise<void>;
  onDelete: (mediaId: string) => void;
  onSelect?: (url: string) => void;
  isSelectionMode?: boolean;
}

export function MediaLibrary({
  storeId,
  media,
  onUpload,
  onDelete,
  onSelect,
  isSelectionMode = false,
}: MediaLibraryProps) {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedMedia, setSelectedMedia] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  const filteredMedia = media.filter(item =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'image': return FileImage;
      case 'video': return Film;
      default: return File;
    }
  };

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      await handleUpload(files);
    }
  }, []);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      await handleUpload(files);
    }
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUpload = async (files: File[]) => {
    setUploading(true);
    try {
      await onUpload(files);
      toast({ 
        title: 'Upload Complete', 
        description: `${files.length} file(s) uploaded successfully` 
      });
    } catch (error) {
      toast({ 
        title: 'Upload Failed', 
        description: 'Failed to upload files. Please try again.',
        variant: 'destructive'
      });
    }
    setUploading(false);
  };

  const handleCopyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(url);
      setTimeout(() => setCopiedUrl(null), 2000);
      toast({ title: 'Copied!', description: 'URL copied to clipboard' });
    } catch {
      toast({ title: 'Error', description: 'Failed to copy URL', variant: 'destructive' });
    }
  };

  const handleSelectMedia = (item: MediaItem) => {
    if (isSelectionMode && onSelect) {
      onSelect(item.url);
    } else {
      setSelectedMedia(item.id);
    }
  };

  const selectedItem = media.find(m => m.id === selectedMedia);

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold flex items-center gap-2">
              <Image className="h-4 w-4" />
              Media Library
            </h3>
            <p className="text-xs text-muted-foreground">{media.length} files</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
              <Button
                variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                size="sm"
                className="h-7 w-7 p-0"
                onClick={() => setViewMode('grid')}
              >
                <Grid3X3 className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'secondary' : 'ghost'}
                size="sm"
                className="h-7 w-7 p-0"
                onClick={() => setViewMode('list')}
              >
                <List className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </div>
        
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search files..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {/* Upload Zone */}
      <div
        className={cn(
          "m-4 border-2 border-dashed rounded-lg transition-colors",
          dragActive 
            ? "border-primary bg-primary/5" 
            : "border-muted-foreground/25 hover:border-primary/50"
        )}
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
      >
        <div className="p-6 text-center">
          {uploading ? (
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">Uploading...</p>
            </div>
          ) : (
            <>
              <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
              <p className="text-sm font-medium">Drop files here or click to upload</p>
              <p className="text-xs text-muted-foreground mt-1">
                PNG, JPG, GIF, SVG, MP4 up to 10MB
              </p>
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                multiple
                accept="image/*,video/*"
                onChange={handleFileSelect}
              />
              <Button 
                variant="outline" 
                size="sm" 
                className="mt-3"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-4 w-4 mr-2" />
                Browse Files
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Media Grid/List */}
      <ScrollArea className="flex-1 px-4 pb-4">
        {filteredMedia.length === 0 ? (
          <div className="text-center py-12">
            <FolderOpen className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
            <p className="text-muted-foreground">
              {searchQuery ? 'No files match your search' : 'No files uploaded yet'}
            </p>
            <p className="text-sm text-muted-foreground">
              Upload images to use across your store
            </p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-3 gap-3">
            {filteredMedia.map((item) => (
              <button
                key={item.id}
                onClick={() => handleSelectMedia(item)}
                className={cn(
                  "relative aspect-square rounded-lg overflow-hidden border-2 transition-all group",
                  selectedMedia === item.id 
                    ? "border-primary ring-2 ring-primary/30" 
                    : "border-transparent hover:border-primary/50"
                )}
              >
                {item.type === 'image' ? (
                  <img 
                    src={item.url} 
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-muted flex items-center justify-center">
                    {(() => {
                      const FileIcon = getFileIcon(item.type);
                      return <FileIcon className="h-8 w-8 text-muted-foreground" />;
                    })()}
                  </div>
                )}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <Button size="icon" variant="secondary" className="h-8 w-8" onClick={(e) => {
                    e.stopPropagation();
                    handleCopyUrl(item.url);
                  }}>
                    {copiedUrl === item.url ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </Button>
                  <Button size="icon" variant="destructive" className="h-8 w-8" onClick={(e) => {
                    e.stopPropagation();
                    setDeleteConfirmId(item.id);
                  }}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                {isSelectionMode && selectedMedia === item.id && (
                  <div className="absolute top-2 right-2 bg-primary text-primary-foreground rounded-full p-1">
                    <Check className="h-3 w-3" />
                  </div>
                )}
              </button>
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {filteredMedia.map((item) => {
              const FileIcon = getFileIcon(item.type);
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelectMedia(item)}
                  className={cn(
                    "w-full flex items-center gap-3 p-3 rounded-lg border transition-all text-left",
                    selectedMedia === item.id 
                      ? "border-primary bg-primary/5" 
                      : "border-transparent hover:bg-muted/50"
                  )}
                >
                  <div className="w-12 h-12 rounded overflow-hidden bg-muted flex items-center justify-center flex-shrink-0">
                    {item.type === 'image' ? (
                      <img src={item.url} alt={item.name} className="w-full h-full object-cover" />
                    ) : (
                      <FileIcon className="h-5 w-5 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{item.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatFileSize(item.size)} • {new Date(item.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button 
                      size="icon" 
                      variant="ghost" 
                      className="h-8 w-8"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopyUrl(item.url);
                      }}
                    >
                      {copiedUrl === item.url ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    </Button>
                    <Button 
                      size="icon" 
                      variant="ghost" 
                      className="h-8 w-8 text-destructive"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteConfirmId(item.id);
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </ScrollArea>

      {/* Selection Mode Footer */}
      {isSelectionMode && selectedMedia && (
        <div className="p-4 border-t bg-muted/50">
          <Button className="w-full" onClick={() => {
            const item = media.find(m => m.id === selectedMedia);
            if (item && onSelect) {
              onSelect(item.url);
            }
          }}>
            <Check className="h-4 w-4 mr-2" />
            Select Image
          </Button>
        </div>
      )}

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteConfirmId} onOpenChange={(open) => !open && setDeleteConfirmId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete File?</AlertDialogTitle>
            <AlertDialogDescription>
              This file will be permanently deleted. Any sections using this image will show a broken image.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => {
                if (deleteConfirmId) {
                  onDelete(deleteConfirmId);
                  setDeleteConfirmId(null);
                  if (selectedMedia === deleteConfirmId) {
                    setSelectedMedia(null);
                  }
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

// Standalone Media Picker Dialog
interface MediaPickerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  storeId: string;
  media: MediaItem[];
  onUpload: (files: File[]) => Promise<void>;
  onDelete: (mediaId: string) => void;
  onSelect: (url: string) => void;
}

export function MediaPicker({
  open,
  onOpenChange,
  storeId,
  media,
  onUpload,
  onDelete,
  onSelect,
}: MediaPickerProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl h-[80vh] flex flex-col p-0">
        <DialogHeader className="px-6 pt-6 pb-0">
          <DialogTitle>Select Image</DialogTitle>
          <DialogDescription>
            Choose an image from your library or upload a new one.
          </DialogDescription>
        </DialogHeader>
        <div className="flex-1 overflow-hidden">
          <MediaLibrary
            storeId={storeId}
            media={media}
            onUpload={onUpload}
            onDelete={onDelete}
            onSelect={(url) => {
              onSelect(url);
              onOpenChange(false);
            }}
            isSelectionMode={true}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
