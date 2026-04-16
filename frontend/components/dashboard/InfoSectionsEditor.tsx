import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { RichTextEditor } from '@/components/ui/rich-text-editor';
import { Plus, Pencil, Trash2, GripVertical } from 'lucide-react';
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
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

export interface InfoSection {
  id: string;
  label: string;
  content: string;
}

interface InfoSectionsEditorProps {
  sections: InfoSection[];
  onChange: (sections: InfoSection[]) => void;
}

interface SortableItemProps {
  section: InfoSection;
  index: number;
  onEdit: (index: number) => void;
  onDelete: (index: number) => void;
}

function SortableItem({ section, index, onEdit, onDelete }: SortableItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  // Strip HTML tags for preview
  const stripHtml = (html: string) => {
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || '';
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg border border-border group"
    >
      <button
        type="button"
        className="cursor-grab active:cursor-grabbing touch-none"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-4 w-4 text-muted-foreground" />
      </button>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-foreground">{section.label}</p>
        <p className="text-sm text-muted-foreground truncate">
          {stripHtml(section.content) || 'No content'}
        </p>
      </div>
      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => onEdit(index)}
        >
          <Pencil className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-destructive hover:text-destructive"
          onClick={() => onDelete(index)}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

export function InfoSectionsEditor({ sections, onChange }: InfoSectionsEditorProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [formLabel, setFormLabel] = useState('');
  const [formContent, setFormContent] = useState('');

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = sections.findIndex((s) => s.id === active.id);
      const newIndex = sections.findIndex((s) => s.id === over.id);
      onChange(arrayMove(sections, oldIndex, newIndex));
    }
  };

  const openAddDialog = () => {
    setEditingIndex(null);
    setFormLabel('');
    setFormContent('');
    setDialogOpen(true);
  };

  const openEditDialog = (index: number) => {
    const section = sections[index];
    setEditingIndex(index);
    setFormLabel(section.label);
    setFormContent(section.content);
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!formLabel.trim()) return;

    const newSection: InfoSection = {
      id: editingIndex !== null ? sections[editingIndex].id : `section-${Date.now()}`,
      label: formLabel.trim(),
      content: formContent,
    };

    if (editingIndex !== null) {
      const updated = [...sections];
      updated[editingIndex] = newSection;
      onChange(updated);
    } else {
      onChange([...sections, newSection]);
    }

    setDialogOpen(false);
  };

  const handleDelete = (index: number) => {
    onChange(sections.filter((_, i) => i !== index));
  };

  const addDefaultSections = () => {
    const defaults: InfoSection[] = [
      { id: 'details', label: 'Details', content: '<p>Add product details here...</p>' },
      { id: 'shipping', label: 'Shipping & Returns', content: '<p>Free shipping on orders over $50.</p><ul><li>Standard shipping: 5-7 business days</li><li>Express shipping: 2-3 business days</li></ul><p>30-day return policy.</p>' },
      { id: 'care', label: 'Care Instructions', content: '<p>Add care instructions here...</p>' },
    ];
    onChange([...sections, ...defaults.filter(d => !sections.some(s => s.id === d.id))]);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Product Info Sections</CardTitle>
            <CardDescription>
              Add custom sections like Details, Shipping, Care, etc.
            </CardDescription>
          </div>
          <div className="flex gap-2">
            {sections.length === 0 && (
              <Button type="button" variant="outline" size="sm" onClick={addDefaultSections}>
                Add Defaults
              </Button>
            )}
            <Button type="button" variant="outline" size="sm" onClick={openAddDialog}>
              <Plus className="h-4 w-4 mr-1" />
              Add Section
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {sections.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <p>No info sections added yet.</p>
            <p className="text-sm mt-1">Add sections to display on the product page.</p>
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={sections.map(s => s.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-2">
                {sections.map((section, index) => (
                  <SortableItem
                    key={section.id}
                    section={section}
                    index={index}
                    onEdit={openEditDialog}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingIndex !== null ? 'Edit Section' : 'Add Section'}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="section-label">Section Label *</Label>
                <Input
                  id="section-label"
                  value={formLabel}
                  onChange={(e) => setFormLabel(e.target.value)}
                  placeholder="e.g. Details, Shipping & Returns, Care"
                />
              </div>
              <div className="space-y-2">
                <Label>Content</Label>
                <RichTextEditor
                  value={formContent}
                  onChange={setFormContent}
                  placeholder="Enter section content..."
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="button" onClick={handleSave} disabled={!formLabel.trim()}>
                {editingIndex !== null ? 'Save Changes' : 'Add Section'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
