import { useState, useRef, useCallback } from 'react';
import { Upload, X, Loader2, GripVertical, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  rectSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface SortableImageProps {
  id: string;
  url: string;
  index: number;
  onRemove: () => void;
}

function SortableImage({ id, url, index, onRemove }: SortableImageProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 'auto',
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'relative aspect-square rounded-lg overflow-hidden border bg-muted group',
        isDragging && 'opacity-50 ring-2 ring-primary'
      )}
    >
      <img src={url} alt={`Variant image ${index + 1}`} className="w-full h-full object-cover" />
      
      {/* Drag handle */}
      <div
        {...attributes}
        {...listeners}
        className="absolute top-1 left-1 p-1 rounded bg-black/60 cursor-grab opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <GripVertical className="h-4 w-4 text-white" />
      </div>
      
      {/* Remove button */}
      <Button
        type="button"
        variant="destructive"
        size="icon"
        className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
        onClick={onRemove}
      >
        <X className="h-3 w-3" />
      </Button>
      
      {/* Main badge */}
      {index === 0 && (
        <span className="absolute bottom-1 left-1 text-[10px] bg-primary text-primary-foreground px-1.5 py-0.5 rounded font-medium">
          Main
        </span>
      )}
    </div>
  );
}

interface VariantImageUploaderProps {
  images: string[];
  onChange: (images: string[]) => void;
  onUpload: (file: File) => Promise<string | null>;
  maxImages?: number;
}

export function VariantImageUploader({
  images = [],
  onChange,
  onUpload,
  maxImages = 10,
}: VariantImageUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadingCount, setUploadingCount] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const isUploading = uploadingCount > 0;

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = images.findIndex((_, i) => `img-${i}` === active.id);
      const newIndex = images.findIndex((_, i) => `img-${i}` === over.id);
      onChange(arrayMove(images, oldIndex, newIndex));
    }
  };

  const handleFileDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleFileDragLeave = useCallback((e: React.DragEvent) => {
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

  const handleFileDrop = useCallback((e: React.DragEvent) => {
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
    e.target.value = '';
  };

  const removeImage = (index: number) => {
    onChange(images.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-3">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={images.map((_, i) => `img-${i}`)}
          strategy={rectSortingStrategy}
        >
          <div className="grid grid-cols-4 gap-2">
            {images.map((url, idx) => (
              <SortableImage
                key={`img-${idx}`}
                id={`img-${idx}`}
                url={url}
                index={idx}
                onRemove={() => removeImage(idx)}
              />
            ))}

            {/* Upload button */}
            {images.length < maxImages && (
              <div
                onClick={() => !isUploading && fileInputRef.current?.click()}
                onDragOver={handleFileDragOver}
                onDragLeave={handleFileDragLeave}
                onDrop={handleFileDrop}
                className={cn(
                  'aspect-square rounded-lg border-2 border-dashed transition-all cursor-pointer',
                  'flex flex-col items-center justify-center gap-1',
                  isDragging 
                    ? 'border-primary bg-primary/10' 
                    : 'border-muted-foreground/30 hover:border-primary/50 hover:bg-muted/30',
                  isUploading && 'pointer-events-none opacity-60'
                )}
              >
                {isUploading ? (
                  <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                ) : (
                  <>
                    <Upload className="h-5 w-5 text-muted-foreground" />
                    <span className="text-[10px] text-muted-foreground">Upload</span>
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
          </div>
        </SortableContext>
      </DndContext>

      {images.length === 0 && (
        <p className="text-xs text-muted-foreground text-center">
          Drag to reorder • First image is main
        </p>
      )}
    </div>
  );
}
