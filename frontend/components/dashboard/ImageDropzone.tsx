import { useState, useRef, useCallback } from 'react';
import { Upload, X, Loader2, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface ImageDropzoneProps {
  value?: string;
  onChange: (url: string) => void;
  onUpload: (file: File) => Promise<string | null>;
  uploading?: boolean;
  placeholder?: string;
  className?: string;
  aspectRatio?: 'square' | 'video' | 'banner';
}

export function ImageDropzone({
  value,
  onChange,
  onUpload,
  uploading = false,
  placeholder = 'Drag & drop an image or click to upload',
  className,
  aspectRatio = 'banner',
}: ImageDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isLocalUploading, setIsLocalUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isUploading = uploading || isLocalUploading;

  const aspectClass = {
    square: 'aspect-square',
    video: 'aspect-video',
    banner: 'h-40',
  }[aspectRatio];

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const processFile = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) return;
    
    setIsLocalUploading(true);
    try {
      const url = await onUpload(file);
      if (url) onChange(url);
    } finally {
      setIsLocalUploading(false);
    }
  }, [onUpload, onChange]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  }, [processFile]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handlePaste = useCallback((e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    for (const item of items) {
      if (item.type.startsWith('image/')) {
        e.preventDefault();
        const file = item.getAsFile();
        if (file) processFile(file);
        break;
      }
    }
  }, [processFile]);

  if (value) {
    return (
      <div className={cn('relative rounded-xl overflow-hidden border group', aspectClass, className)}>
        <img 
          src={value} 
          alt="Uploaded image" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
          <Button 
            variant="secondary" 
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
          >
            <Upload className="h-4 w-4 mr-1" />
            Replace
          </Button>
          <Button 
            variant="destructive" 
            size="sm"
            onClick={() => onChange('')}
            disabled={isUploading}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
        />
        {isUploading && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-white" />
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div
        onClick={() => !isUploading && fileInputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onPaste={handlePaste}
        tabIndex={0}
        className={cn(
          'relative border-2 border-dashed rounded-xl transition-all cursor-pointer',
          'flex flex-col items-center justify-center gap-3 p-6',
          'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2',
          isDragging 
            ? 'border-primary bg-primary/10 scale-[1.02]' 
            : 'border-muted-foreground/30 hover:border-primary/50 hover:bg-muted/30',
          isUploading && 'pointer-events-none opacity-60',
          aspectClass,
          className
        )}
      >
        {isUploading ? (
          <>
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Uploading...</p>
          </>
        ) : isDragging ? (
          <>
            <Upload className="h-10 w-10 text-primary animate-bounce" />
            <p className="text-sm font-medium text-primary">Drop image here</p>
          </>
        ) : (
          <>
            <div className="p-3 rounded-full bg-muted">
              <ImageIcon className="h-8 w-8 text-muted-foreground" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-foreground">{placeholder}</p>
              <p className="text-xs text-muted-foreground mt-1">
                Supports JPG, PNG, WebP • Max 5MB
              </p>
            </div>
          </>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>
      
      <div className="flex items-center gap-2">
        <div className="flex-1 h-px bg-border" />
        <span className="text-xs text-muted-foreground">or paste URL</span>
        <div className="flex-1 h-px bg-border" />
      </div>
      
      <Input 
        value={value || ''} 
        onChange={(e) => onChange(e.target.value)}
        placeholder="https://example.com/image.jpg"
        className="h-10"
      />
    </div>
  );
}

interface MultiImageDropzoneProps {
  images: string[];
  onChange: (images: string[]) => void;
  onUpload: (file: File) => Promise<string | null>;
  uploading?: boolean;
  maxImages?: number;
}

export function MultiImageDropzone({
  images = [],
  onChange,
  onUpload,
  uploading = false,
  maxImages = 20,
}: MultiImageDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadingCount, setUploadingCount] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isUploading = uploading || uploadingCount > 0;

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const processFiles = useCallback(async (files: FileList) => {
    const imageFiles = Array.from(files).filter(f => f.type.startsWith('image/'));
    const availableSlots = maxImages - images.length;
    const filesToUpload = imageFiles.slice(0, availableSlots);

    if (filesToUpload.length === 0) return;

    setUploadingCount(filesToUpload.length);
    
    const uploadedUrls: string[] = [];
    for (const file of filesToUpload) {
      try {
        const url = await onUpload(file);
        if (url) uploadedUrls.push(url);
      } finally {
        setUploadingCount(prev => prev - 1);
      }
    }

    if (uploadedUrls.length > 0) {
      onChange([...images, ...uploadedUrls]);
    }
  }, [images, maxImages, onChange, onUpload]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (e.dataTransfer.files) {
      processFiles(e.dataTransfer.files);
    }
  }, [processFiles]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      processFiles(e.target.files);
    }
  };

  const removeImage = (index: number) => {
    onChange(images.filter((_, i) => i !== index));
  };

  const updateImageUrl = (index: number, url: string) => {
    const newImages = [...images];
    newImages[index] = url;
    onChange(newImages);
  };

  return (
    <div className="space-y-4">
      {/* Image Grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          {images.map((url, idx) => (
            <div key={idx} className="relative group aspect-square rounded-lg overflow-hidden border bg-muted">
              {url ? (
                <img src={url} alt={`Image ${idx + 1}`} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <ImageIcon className="h-6 w-6 text-muted-foreground" />
                </div>
              )}
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Button 
                  variant="destructive" 
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => removeImage(idx)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Drop Zone */}
      {images.length < maxImages && (
        <div
          onClick={() => !isUploading && fileInputRef.current?.click()}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={cn(
            'relative border-2 border-dashed rounded-xl transition-all cursor-pointer',
            'flex flex-col items-center justify-center gap-2 p-6',
            isDragging 
              ? 'border-primary bg-primary/10 scale-[1.01]' 
              : 'border-muted-foreground/30 hover:border-primary/50 hover:bg-muted/30',
            isUploading && 'pointer-events-none'
          )}
        >
          {isUploading ? (
            <>
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">
                Uploading {uploadingCount} image{uploadingCount > 1 ? 's' : ''}...
              </p>
            </>
          ) : isDragging ? (
            <>
              <Upload className="h-8 w-8 text-primary animate-bounce" />
              <p className="text-sm font-medium text-primary">Drop images here</p>
            </>
          ) : (
            <>
              <Upload className="h-8 w-8 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                Drag & drop images or <span className="text-primary font-medium">browse</span>
              </p>
              <p className="text-xs text-muted-foreground">
                {images.length}/{maxImages} images • Supports multiple files
              </p>
            </>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>
      )}

      {/* URL Input for manual entry */}
      <div className="flex gap-2">
        <Input 
          placeholder="Or paste image URL and press Enter"
          className="h-9 text-sm"
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              const input = e.currentTarget;
              const url = input.value.trim();
              if (url && images.length < maxImages) {
                onChange([...images, url]);
                input.value = '';
              }
            }
          }}
        />
      </div>
    </div>
  );
}
