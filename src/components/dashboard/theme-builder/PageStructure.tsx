// Page Structure - Left sidebar showing page hierarchy like Shopify
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { v2SectionRegistry, V2SectionConfig } from '@/components/storefront/v2/registry';
import {
  GripVertical,
  Eye,
  EyeOff,
  Trash2,
  Copy,
  ChevronDown,
  ChevronRight,
  Plus,
  Settings,
  Layout,
  Type,
  Image,
  ShoppingBag,
} from 'lucide-react';

export type PageType = 'homepage' | 'collection' | 'product' | 'cart' | 'checkout' | 'account';

export interface PageConfig {
  id: PageType;
  label: string;
  icon: string;
}

export const pageConfigs: PageConfig[] = [
  { id: 'homepage', label: 'Home page', icon: '🏠' },
  { id: 'collection', label: 'Collection', icon: '📁' },
  { id: 'product', label: 'Product', icon: '🛍️' },
  { id: 'cart', label: 'Cart', icon: '🛒' },
  { id: 'checkout', label: 'Checkout', icon: '💳' },
  { id: 'account', label: 'Account', icon: '👤' },
];

interface PageStructureProps {
  activePage: PageType;
  sections: V2SectionConfig[];
  selectedSectionId: string | null;
  onPageChange: (page: PageType) => void;
  onSectionSelect: (id: string | null) => void;
  onSectionToggle: (id: string) => void;
  onSectionDelete: (id: string) => void;
  onSectionDuplicate: (id: string) => void;
  onSectionsReorder: (sections: V2SectionConfig[]) => void;
  onAddSection: () => void;
}

// Sortable Section Item
function SortableSectionItem({
  section,
  isSelected,
  onSelect,
  onToggle,
  onDelete,
  onDuplicate,
}: {
  section: V2SectionConfig;
  isSelected: boolean;
  onSelect: () => void;
  onToggle: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
}) {
  const def = v2SectionRegistry[section.type];
  const [isExpanded, setIsExpanded] = useState(false);
  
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
  };

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      layout
      className={cn(
        'relative',
        isDragging && 'z-50'
      )}
    >
      <div
        className={cn(
          'flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-all group',
          isSelected
            ? 'bg-primary/10 text-primary'
            : 'hover:bg-muted',
          !section.enabled && 'opacity-50',
          isDragging && 'shadow-lg bg-background ring-2 ring-primary'
        )}
        onClick={onSelect}
      >
        {/* Drag Handle */}
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing p-0.5 touch-none opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={(e) => e.stopPropagation()}
        >
          <GripVertical className="h-4 w-4 text-muted-foreground" />
        </button>

        {/* Expand toggle (if has nested content) */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            setIsExpanded(!isExpanded);
          }}
          className="p-0.5"
        >
          {isExpanded ? (
            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
          )}
        </button>

        {/* Icon */}
        <span className="text-base">{def.icon}</span>

        {/* Name */}
        <span className="flex-1 text-sm font-medium truncate">{def.name}</span>

        {/* Actions */}
        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDuplicate();
            }}
            className="p-1 hover:bg-muted rounded"
            title="Duplicate"
          >
            <Copy className="h-3 w-3 text-muted-foreground" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="p-1 hover:bg-destructive/10 rounded"
            title="Delete"
          >
            <Trash2 className="h-3 w-3 text-destructive" />
          </button>
        </div>

        {/* Visibility toggle */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggle();
          }}
          className={cn(
            'p-1 rounded transition-colors',
            section.enabled ? 'text-primary' : 'text-muted-foreground'
          )}
          title={section.enabled ? 'Hide section' : 'Show section'}
        >
          {section.enabled ? (
            <Eye className="h-3.5 w-3.5" />
          ) : (
            <EyeOff className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      {/* Nested blocks placeholder */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="ml-8 mt-1 space-y-1"
          >
            <button className="flex items-center gap-2 w-full px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors">
              <Plus className="h-3 w-3" />
              Add block
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export function PageStructure({
  activePage,
  sections,
  selectedSectionId,
  onPageChange,
  onSectionSelect,
  onSectionToggle,
  onSectionDelete,
  onSectionDuplicate,
  onSectionsReorder,
  onAddSection,
}: PageStructureProps) {
  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // Group sections by area
  const headerSections = sections.filter(s => 
    ['v2-header', 'v2-top-bar'].includes(s.type)
  );
  const contentSections = sections.filter(s => 
    !['v2-header', 'v2-top-bar', 'v2-footer'].includes(s.type)
  );
  const footerSections = sections.filter(s => 
    s.type === 'v2-footer'
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveDragId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveDragId(null);
    const { active, over } = event;
    
    if (!over || active.id === over.id) return;

    const oldIndex = sections.findIndex((s) => s.id === active.id);
    const newIndex = sections.findIndex((s) => s.id === over.id);
    
    onSectionsReorder(arrayMove(sections, oldIndex, newIndex));
  };

  const activeDragSection = activeDragId 
    ? sections.find(s => s.id === activeDragId)
    : null;

  return (
    <div className="h-full flex flex-col bg-card border-r">
      {/* Page Selector */}
      <div className="p-4 border-b">
        <select
          value={activePage}
          onChange={(e) => onPageChange(e.target.value as PageType)}
          className="w-full px-3 py-2 text-sm font-medium bg-muted border-0 rounded-lg cursor-pointer"
        >
          {pageConfigs.map((page) => (
            <option key={page.id} value={page.id}>
              {page.icon} {page.label}
            </option>
          ))}
        </select>
      </div>

      {/* Page Structure */}
      <ScrollArea className="flex-1">
        <div className="p-3 space-y-4">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            {/* Header Section */}
            <div className="space-y-1">
              <div className="flex items-center gap-2 px-2 py-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                <Layout className="h-3.5 w-3.5" />
                Header
              </div>
              <SortableContext
                items={headerSections.map(s => s.id)}
                strategy={verticalListSortingStrategy}
              >
                {headerSections.map((section) => (
                  <SortableSectionItem
                    key={section.id}
                    section={section}
                    isSelected={selectedSectionId === section.id}
                    onSelect={() => onSectionSelect(section.id)}
                    onToggle={() => onSectionToggle(section.id)}
                    onDelete={() => onSectionDelete(section.id)}
                    onDuplicate={() => onSectionDuplicate(section.id)}
                  />
                ))}
              </SortableContext>
              <button
                onClick={onAddSection}
                className="flex items-center gap-2 w-full px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors"
              >
                <Plus className="h-4 w-4" />
                Add section
              </button>
            </div>

            {/* Template / Content Sections */}
            <div className="space-y-1">
              <div className="flex items-center gap-2 px-2 py-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                <Image className="h-3.5 w-3.5" />
                Template
              </div>
              <SortableContext
                items={contentSections.map(s => s.id)}
                strategy={verticalListSortingStrategy}
              >
                {contentSections.map((section) => (
                  <SortableSectionItem
                    key={section.id}
                    section={section}
                    isSelected={selectedSectionId === section.id}
                    onSelect={() => onSectionSelect(section.id)}
                    onToggle={() => onSectionToggle(section.id)}
                    onDelete={() => onSectionDelete(section.id)}
                    onDuplicate={() => onSectionDuplicate(section.id)}
                  />
                ))}
              </SortableContext>
              <button
                onClick={onAddSection}
                className="flex items-center gap-2 w-full px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors"
              >
                <Plus className="h-4 w-4" />
                Add section
              </button>
            </div>

            {/* Footer Section */}
            <div className="space-y-1">
              <div className="flex items-center gap-2 px-2 py-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                <Type className="h-3.5 w-3.5" />
                Footer
              </div>
              <SortableContext
                items={footerSections.map(s => s.id)}
                strategy={verticalListSortingStrategy}
              >
                {footerSections.map((section) => (
                  <SortableSectionItem
                    key={section.id}
                    section={section}
                    isSelected={selectedSectionId === section.id}
                    onSelect={() => onSectionSelect(section.id)}
                    onToggle={() => onSectionToggle(section.id)}
                    onDelete={() => onSectionDelete(section.id)}
                    onDuplicate={() => onSectionDuplicate(section.id)}
                  />
                ))}
              </SortableContext>
              <button
                onClick={onAddSection}
                className="flex items-center gap-2 w-full px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors"
              >
                <Plus className="h-4 w-4" />
                Add section to Footer
              </button>
            </div>

            {/* Drag Overlay */}
            <DragOverlay>
              {activeDragSection && (
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-background shadow-lg ring-2 ring-primary">
                  <GripVertical className="h-4 w-4 text-muted-foreground" />
                  <span className="text-base">{v2SectionRegistry[activeDragSection.type].icon}</span>
                  <span className="text-sm font-medium">
                    {v2SectionRegistry[activeDragSection.type].name}
                  </span>
                </div>
              )}
            </DragOverlay>
          </DndContext>
        </div>
      </ScrollArea>
    </div>
  );
}
