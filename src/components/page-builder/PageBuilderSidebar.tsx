// Page Builder Sidebar
// Left panel with pages, sections, and branding controls

import React, { useState } from 'react';
import { DndContext, DragEndEvent, SensorDescriptor } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Layout,
  FileText,
  Plus,
  ChevronDown,
  ChevronRight,
  GripVertical,
  Eye,
  EyeOff,
  Copy,
  Trash2,
  Sparkles,
  Palette,
  Store,
  ShoppingCart,
  CreditCard,
  Search,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import {
  BusinessType,
  SectionInstance,
  SectionType,
  ThemePresetId,
  getSectionsByCategory,
  getSectionsForBusinessType,
  sectionCategoryLabels,
  getBusinessType,
} from '@/lib/business-types';
import { getThemePreset } from '@/lib/business-types/themes/presets';
import { DynamicIcon } from '@/components/page-builder/DynamicIcon';

type PageType = 'homepage' | 'collection' | 'product' | 'cart' | 'checkout';

interface PageBuilderSidebarProps {
  businessType: BusinessType;
  currentPage: PageType;
  sections: SectionInstance[];
  selectedSectionId: string | null;
  themePreset: ThemePresetId;
  onPageChange: (page: PageType) => void;
  onSelectSection: (id: string) => void;
  onAddSection: (type: SectionType) => void;
  onToggleSection: (id: string) => void;
  onDeleteSection: (id: string) => void;
  onDuplicateSection: (id: string) => void;
  onBusinessTypeClick: () => void;
  onThemeClick: () => void;
  onAIClick: () => void;
  onDragEnd: (event: DragEndEvent) => void;
  sensors: SensorDescriptor<unknown>[];
}

const pageConfigs: { id: PageType; label: string; icon: React.ReactNode }[] = [
  { id: 'homepage', label: 'Homepage', icon: <Layout className="h-4 w-4" /> },
  { id: 'collection', label: 'Collection', icon: <Store className="h-4 w-4" /> },
  { id: 'product', label: 'Product', icon: <FileText className="h-4 w-4" /> },
  { id: 'cart', label: 'Cart', icon: <ShoppingCart className="h-4 w-4" /> },
  { id: 'checkout', label: 'Checkout', icon: <CreditCard className="h-4 w-4" /> },
];

// Sortable Section Item
function SortableSectionItem({
  section,
  isSelected,
  businessType,
  onSelect,
  onToggle,
  onDelete,
  onDuplicate,
}: {
  section: SectionInstance;
  isSelected: boolean;
  businessType: BusinessType;
  onSelect: () => void;
  onToggle: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
}) {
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

  const sectionDefs = getSectionsForBusinessType(businessType);
  const definition = sectionDefs.find(s => s.type === section.type);

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'group flex items-center gap-2 p-2 rounded-lg border transition-all',
        isDragging && 'opacity-50 shadow-lg',
        isSelected
          ? 'bg-primary/10 border-primary'
          : 'bg-card border-transparent hover:border-border'
      )}
    >
      <button
        {...attributes}
        {...listeners}
        className="p-1 text-muted-foreground hover:text-foreground cursor-grab active:cursor-grabbing"
      >
        <GripVertical className="h-4 w-4" />
      </button>

      <button
        onClick={onSelect}
        className="flex-1 flex items-center gap-2 text-left"
      >
        <DynamicIcon name={definition?.icon || 'Box'} className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm font-medium truncate">
          {definition?.name || section.type}
        </span>
      </button>

      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6"
          onClick={onToggle}
        >
          {section.enabled ? (
            <Eye className="h-3 w-3" />
          ) : (
            <EyeOff className="h-3 w-3 text-muted-foreground" />
          )}
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6"
          onClick={onDuplicate}
        >
          <Copy className="h-3 w-3" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 text-destructive hover:text-destructive"
          onClick={onDelete}
        >
          <Trash2 className="h-3 w-3" />
        </Button>
      </div>
    </div>
  );
}

export function PageBuilderSidebar({
  businessType,
  currentPage,
  sections,
  selectedSectionId,
  themePreset,
  onPageChange,
  onSelectSection,
  onAddSection,
  onToggleSection,
  onDeleteSection,
  onDuplicateSection,
  onBusinessTypeClick,
  onThemeClick,
  onAIClick,
  onDragEnd,
  sensors,
}: PageBuilderSidebarProps) {
  const [pagesOpen, setPagesOpen] = useState(true);
  const [sectionsOpen, setSectionsOpen] = useState(true);
  const [brandingOpen, setBrandingOpen] = useState(false);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const businessConfig = getBusinessType(businessType);
  const theme = getThemePreset(themePreset);
  const sectionsByCategory = getSectionsByCategory(businessType);

  const enabledCount = sections.filter(s => s.enabled).length;

  return (
    <div className="w-72 border-r bg-card flex flex-col shrink-0">
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          {/* Business Type & Theme */}
          <div className="space-y-2">
            <button
              onClick={onBusinessTypeClick}
              className="w-full flex items-center gap-3 p-3 rounded-lg border hover:border-primary/50 transition-colors text-left"
            >
              <div 
                className="w-10 h-10 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: businessConfig?.color }}
              >
                <DynamicIcon name={businessConfig?.icon || 'Store'} className="h-5 w-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{businessConfig?.name}</p>
                <p className="text-xs text-muted-foreground">Business Type</p>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </button>

            <button
              onClick={onThemeClick}
              className="w-full flex items-center gap-3 p-3 rounded-lg border hover:border-primary/50 transition-colors text-left"
            >
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary/20 to-primary/40 flex items-center justify-center">
                <Palette className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{theme?.name}</p>
                <p className="text-xs text-muted-foreground">Theme</p>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </button>
          </div>

          {/* AI Generator */}
          <Button
            variant="outline"
            className="w-full justify-start gap-2 bg-gradient-to-r from-violet-500/10 to-purple-500/10 border-violet-500/20 hover:border-violet-500/40"
            onClick={onAIClick}
          >
            <Sparkles className="h-4 w-4 text-violet-500" />
            <span>Generate with AI</span>
          </Button>

          {/* Pages */}
          <Collapsible open={pagesOpen} onOpenChange={setPagesOpen}>
            <CollapsibleTrigger className="flex items-center justify-between w-full py-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Pages
              </span>
              {pagesOpen ? (
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              ) : (
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              )}
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-1 pt-2">
              {pageConfigs.map((page) => (
                <button
                  key={page.id}
                  onClick={() => onPageChange(page.id)}
                  className={cn(
                    'w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors',
                    currentPage === page.id
                      ? 'bg-primary text-primary-foreground'
                      : 'hover:bg-muted'
                  )}
                >
                  {page.icon}
                  <span>{page.label}</span>
                </button>
              ))}
            </CollapsibleContent>
          </Collapsible>

          {/* Sections */}
          <Collapsible open={sectionsOpen} onOpenChange={setSectionsOpen}>
            <CollapsibleTrigger className="flex items-center justify-between w-full py-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Sections
                </span>
                <Badge variant="secondary" className="text-xs">
                  {enabledCount}
                </Badge>
              </div>
              {sectionsOpen ? (
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              ) : (
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              )}
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-center gap-2"
                onClick={() => setAddDialogOpen(true)}
              >
                <Plus className="h-4 w-4" />
                Add Section
              </Button>

              {sections.length > 0 ? (
                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
                  <SortableContext items={sections.map(s => s.id)} strategy={verticalListSortingStrategy}>
                    <div className="space-y-1">
                      {sections.map((section) => (
                        <SortableSectionItem
                          key={section.id}
                          section={section}
                          isSelected={selectedSectionId === section.id}
                          businessType={businessType}
                          onSelect={() => onSelectSection(section.id)}
                          onToggle={() => onToggleSection(section.id)}
                          onDelete={() => onDeleteSection(section.id)}
                          onDuplicate={() => onDuplicateSection(section.id)}
                        />
                      ))}
                    </div>
                  </SortableContext>
                </DndContext>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p className="text-sm">No sections yet</p>
                  <p className="text-xs mt-1">Add sections to build your page</p>
                </div>
              )}
            </CollapsibleContent>
          </Collapsible>

          {/* Branding */}
          <Collapsible open={brandingOpen} onOpenChange={setBrandingOpen}>
            <CollapsibleTrigger className="flex items-center justify-between w-full py-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Branding
              </span>
              {brandingOpen ? (
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              ) : (
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              )}
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-3 pt-2">
              <div className="text-sm text-muted-foreground">
                Global branding options coming soon...
              </div>
            </CollapsibleContent>
          </Collapsible>
        </div>
      </ScrollArea>

      {/* Add Section Dialog */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>Add Section</DialogTitle>
          </DialogHeader>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search sections..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          <ScrollArea className="flex-1 -mx-6 px-6">
            <div className="space-y-6 py-4">
              {Object.entries(sectionsByCategory).map(([category, categorySections]) => {
                const filteredSections = categorySections.filter(s =>
                  s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  s.description.toLowerCase().includes(searchQuery.toLowerCase())
                );

                if (filteredSections.length === 0) return null;

                return (
                  <div key={category}>
                    <h3 className="text-sm font-semibold mb-3">
                      {sectionCategoryLabels[category] || category}
                    </h3>
                    <div className="grid grid-cols-2 gap-2">
                      {filteredSections.map((section) => (
                        <button
                          key={section.type}
                          onClick={() => {
                            onAddSection(section.type);
                            setAddDialogOpen(false);
                            setSearchQuery('');
                          }}
                          className="flex items-start gap-3 p-3 rounded-lg border hover:border-primary/50 hover:bg-muted/50 transition-colors text-left"
                        >
                          <div className="w-8 h-8 rounded bg-muted flex items-center justify-center shrink-0">
                            <DynamicIcon name={section.icon} className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium">{section.name}</p>
                            <p className="text-xs text-muted-foreground line-clamp-2">
                              {section.description}
                            </p>
                            {section.aiGeneratable && (
                              <Badge variant="secondary" className="mt-1 text-xs">
                                <Sparkles className="h-3 w-3 mr-1" />
                                AI
                              </Badge>
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Need to import closestCenter
import { closestCenter } from '@dnd-kit/core';
