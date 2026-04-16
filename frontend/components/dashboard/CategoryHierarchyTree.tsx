import { useState } from 'react';
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  GripVertical, ChevronRight, ChevronDown, Pencil, Trash2, 
  FolderTree, Eye, EyeOff, Menu, Plus
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url?: string | null;
  wallpaper_url?: string | null;
  meta_title?: string | null;
  meta_description?: string | null;
  is_active: boolean;
  sort_order: number;
  parent_id: string | null;
  show_in_mega_menu: boolean;
  icon: string | null;
}

interface CategoryHierarchyTreeProps {
  categories: Category[];
  onEdit: (category: Category) => void;
  onDelete: (id: string) => void;
  onToggleMegaMenu: (category: Category) => void;
  onToggleActive: (category: Category) => void;
  onReorder: (categoryId: string, newParentId: string | null, newSortOrder: number) => void;
  onAddChild: (parentId: string) => void;
}

interface SortableCategoryItemProps {
  category: Category;
  children: Category[];
  level: number;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onEdit: (category: Category) => void;
  onDelete: (id: string) => void;
  onToggleMegaMenu: (category: Category) => void;
  onToggleActive: (category: Category) => void;
  onAddChild: (parentId: string) => void;
  allCategories: Category[];
  expandedIds: string[];
  setExpandedIds: React.Dispatch<React.SetStateAction<string[]>>;
}

function SortableCategoryItem({
  category,
  children,
  level,
  isExpanded,
  onToggleExpand,
  onEdit,
  onDelete,
  onToggleMegaMenu,
  onToggleActive,
  onAddChild,
  allCategories,
  expandedIds,
  setExpandedIds,
}: SortableCategoryItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: category.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const hasChildren = children.length > 0;
  const getIconEmoji = (iconValue: string | null) => {
    if (!iconValue) return null;
    const iconMap: Record<string, string> = {
      shirt: '👕', shoe: '👟', bag: '👜', watch: '⌚', glasses: '👓',
      ring: '💍', cosmetics: '💄', electronics: '📱', home: '🏠', food: '🍕',
      sports: '⚽', toys: '🧸', books: '📚', health: '💊', baby: '👶',
      pet: '🐾', gift: '🎁', sale: '🏷️', new: '✨', star: '⭐',
    };
    return iconMap[iconValue] || null;
  };

  return (
    <div ref={setNodeRef} style={style}>
      <div 
        className={cn(
          'group flex items-center gap-2 p-3 rounded-lg border transition-all hover:bg-muted/50',
          level === 0 ? 'bg-muted/30 border-border' : 'bg-background border-border/50 ml-6',
          isDragging && 'ring-2 ring-primary shadow-lg'
        )}
      >
        {/* Drag Handle */}
        <button 
          className="cursor-grab active:cursor-grabbing p-1 hover:bg-muted rounded opacity-50 group-hover:opacity-100 transition-opacity"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-4 w-4 text-muted-foreground" />
        </button>

        {/* Expand/Collapse */}
        <button
          onClick={onToggleExpand}
          className={cn(
            'p-1 hover:bg-muted rounded transition-colors',
            !hasChildren && 'invisible'
          )}
        >
          {isExpanded ? (
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          ) : (
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          )}
        </button>

        {/* Icon */}
        <div className="h-9 w-9 rounded-lg bg-background border flex items-center justify-center text-lg flex-shrink-0">
          {getIconEmoji(category.icon) || <FolderTree className="h-4 w-4 text-muted-foreground" />}
        </div>

        {/* Name & Slug */}
        <div className="flex-1 min-w-0">
          <p className="font-medium truncate">{category.name}</p>
          <p className="text-xs text-muted-foreground truncate">/{category.slug}</p>
        </div>

        {/* Status Badges */}
        <div className="flex items-center gap-2">
          {category.show_in_mega_menu && (
            <Badge variant="outline" className="text-xs hidden sm:flex">
              <Menu className="h-3 w-3 mr-1" />
              Menu
            </Badge>
          )}
          <Badge 
            variant={category.is_active ? 'default' : 'secondary'}
            className="text-xs"
          >
            {category.is_active ? 'Active' : 'Inactive'}
          </Badge>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => onToggleMegaMenu(category)}
            title={category.show_in_mega_menu ? 'Hide from menu' : 'Show in menu'}
          >
            {category.show_in_mega_menu ? (
              <Menu className="h-4 w-4 text-blue-600" />
            ) : (
              <EyeOff className="h-4 w-4 text-muted-foreground" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => onToggleActive(category)}
            title={category.is_active ? 'Deactivate' : 'Activate'}
          >
            {category.is_active ? (
              <Eye className="h-4 w-4 text-green-600" />
            ) : (
              <EyeOff className="h-4 w-4 text-muted-foreground" />
            )}
          </Button>
          {level === 0 && (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => onAddChild(category.id)}
              title="Add subcategory"
            >
              <Plus className="h-4 w-4 text-muted-foreground" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => onEdit(category)}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => onDelete(category.id)}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      </div>

      {/* Children */}
      <AnimatePresence>
        {isExpanded && hasChildren && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-1 space-y-1"
          >
            <SortableContext items={children.map(c => c.id)} strategy={verticalListSortingStrategy}>
              {children.map((child) => {
                const grandchildren = allCategories.filter(c => c.parent_id === child.id);
                return (
                  <SortableCategoryItem
                    key={child.id}
                    category={child}
                    children={grandchildren}
                    level={level + 1}
                    isExpanded={expandedIds.includes(child.id)}
                    onToggleExpand={() => {
                      setExpandedIds(prev => 
                        prev.includes(child.id) 
                          ? prev.filter(id => id !== child.id)
                          : [...prev, child.id]
                      );
                    }}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onToggleMegaMenu={onToggleMegaMenu}
                    onToggleActive={onToggleActive}
                    onAddChild={onAddChild}
                    allCategories={allCategories}
                    expandedIds={expandedIds}
                    setExpandedIds={setExpandedIds}
                  />
                );
              })}
            </SortableContext>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function CategoryHierarchyTree({
  categories,
  onEdit,
  onDelete,
  onToggleMegaMenu,
  onToggleActive,
  onReorder,
  onAddChild,
}: CategoryHierarchyTreeProps) {
  const [expandedIds, setExpandedIds] = useState<string[]>(
    categories.filter(c => !c.parent_id).map(c => c.id)
  );
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const topLevelCategories = categories.filter(c => !c.parent_id).sort((a, b) => a.sort_order - b.sort_order);
  const getChildren = (parentId: string) => 
    categories.filter(c => c.parent_id === parentId).sort((a, b) => a.sort_order - b.sort_order);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over || active.id === over.id) return;

    const activeCategory = categories.find(c => c.id === active.id);
    const overCategory = categories.find(c => c.id === over.id);

    if (!activeCategory || !overCategory) return;

    // Determine new parent and sort order
    const sameLevel = activeCategory.parent_id === overCategory.parent_id;
    if (sameLevel) {
      // Reorder within same level
      const siblings = categories.filter(c => c.parent_id === activeCategory.parent_id);
      const overIndex = siblings.findIndex(c => c.id === over.id);
      onReorder(activeCategory.id, activeCategory.parent_id, overIndex);
    } else {
      // Move to different parent - make it a child of the over category if it's top-level
      if (!overCategory.parent_id) {
        onReorder(activeCategory.id, overCategory.id, 0);
      }
    }
  };

  const activeCategory = activeId ? categories.find(c => c.id === activeId) : null;

  if (categories.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <FolderTree className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">No categories yet</h3>
          <p className="text-muted-foreground text-center mb-4">
            Create categories to organize your products
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <FolderTree className="h-5 w-5" />
          Category Hierarchy
        </CardTitle>
        <CardDescription>
          Drag and drop to reorder. Click expand to see subcategories.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <SortableContext items={topLevelCategories.map(c => c.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-2">
              {topLevelCategories.map((category) => {
                const children = getChildren(category.id);
                return (
                  <SortableCategoryItem
                    key={category.id}
                    category={category}
                    children={children}
                    level={0}
                    isExpanded={expandedIds.includes(category.id)}
                    onToggleExpand={() => {
                      setExpandedIds(prev => 
                        prev.includes(category.id) 
                          ? prev.filter(id => id !== category.id)
                          : [...prev, category.id]
                      );
                    }}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onToggleMegaMenu={onToggleMegaMenu}
                    onToggleActive={onToggleActive}
                    onAddChild={onAddChild}
                    allCategories={categories}
                    expandedIds={expandedIds}
                    setExpandedIds={setExpandedIds}
                  />
                );
              })}
            </div>
          </SortableContext>

          <DragOverlay>
            {activeCategory && (
              <div className="p-3 rounded-lg border bg-background shadow-xl flex items-center gap-3">
                <GripVertical className="h-4 w-4 text-muted-foreground" />
                <div className="h-9 w-9 rounded-lg bg-muted border flex items-center justify-center text-lg">
                  <FolderTree className="h-4 w-4 text-muted-foreground" />
                </div>
                <span className="font-medium">{activeCategory.name}</span>
              </div>
            )}
          </DragOverlay>
        </DndContext>
      </CardContent>
    </Card>
  );
}
