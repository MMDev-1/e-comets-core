// Mobile Bottom Sheet Filter for Product Listing
// Optimized for touch interactions with smooth animations

import { useState, useEffect } from 'react';
import { motion, AnimatePresence, useDragControls, PanInfo } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Collapsible, 
  CollapsibleContent, 
  CollapsibleTrigger 
} from '@/components/ui/collapsible';
import { ChevronDown, X, Filter, RotateCcw, Check, Palette, Ruler, Tag } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Category {
  id: string;
  name: string;
  slug: string;
  parent_id: string | null;
  productCount?: number;
}

interface FilterAttribute {
  name: string;
  icon?: React.ReactNode;
  values: { value: string; count?: number }[];
}

interface MobileFilterSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: Category[];
  selectedCategories: string[];
  onCategoryChange: (categoryId: string) => void;
  priceRange: [number, number];
  maxPrice: number;
  onPriceChange: (range: [number, number]) => void;
  attributes?: FilterAttribute[];
  selectedAttributes?: Record<string, string[]>;
  onAttributeChange?: (attribute: string, value: string) => void;
  activeFiltersCount: number;
  onClearFilters: () => void;
  onApply: () => void;
  resultCount: number;
}

export function MobileFilterSheet({
  open,
  onOpenChange,
  categories,
  selectedCategories,
  onCategoryChange,
  priceRange,
  maxPrice,
  onPriceChange,
  attributes = [],
  selectedAttributes = {},
  onAttributeChange,
  activeFiltersCount,
  onClearFilters,
  onApply,
  resultCount,
}: MobileFilterSheetProps) {
  const [openSections, setOpenSections] = useState<string[]>(['categories', 'price']);
  const dragControls = useDragControls();

  const toggleSection = (section: string) => {
    setOpenSections(prev =>
      prev.includes(section) 
        ? prev.filter(s => s !== section) 
        : [...prev, section]
    );
  };

  const handleDragEnd = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.velocity.y > 500 || info.offset.y > 200) {
      onOpenChange(false);
    }
  };

  const parentCategories = categories.filter(c => !c.parent_id);
  const childCategories = categories.filter(c => c.parent_id);
  const getCategoryChildren = (parentId: string) => 
    childCategories.filter(c => c.parent_id === parentId);

  // Get attribute icon
  const getAttributeIcon = (name: string) => {
    const lowerName = name.toLowerCase();
    if (lowerName.includes('color') || lowerName.includes('colour')) return <Palette className="h-4 w-4" />;
    if (lowerName.includes('size')) return <Ruler className="h-4 w-4" />;
    return <Tag className="h-4 w-4" />;
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/50 z-50 lg:hidden"
            onClick={() => onOpenChange(false)}
          />

          {/* Bottom Sheet */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            drag="y"
            dragControls={dragControls}
            dragConstraints={{ top: 0 }}
            dragElastic={0.2}
            onDragEnd={handleDragEnd}
            className="fixed bottom-0 left-0 right-0 z-50 bg-background rounded-t-3xl max-h-[85vh] flex flex-col lg:hidden shadow-2xl"
          >
            {/* Handle */}
            <div 
              className="flex justify-center py-3 cursor-grab active:cursor-grabbing"
              onPointerDown={(e) => dragControls.start(e)}
            >
              <div className="w-12 h-1.5 rounded-full bg-muted-foreground/20" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-6 pb-4 border-b border-border/50">
              <div className="flex items-center gap-3">
                <Filter className="h-5 w-5 text-foreground" />
                <h2 className="text-lg font-semibold">Filters</h2>
                {activeFiltersCount > 0 && (
                  <Badge className="h-6 px-2 text-xs">
                    {activeFiltersCount}
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-2">
                {activeFiltersCount > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onClearFilters}
                    className="h-8 text-xs"
                  >
                    <RotateCcw className="h-3 w-3 mr-1" />
                    Clear
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onOpenChange(false)}
                  className="h-8 w-8"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Filter Content */}
            <ScrollArea className="flex-1 px-6">
              <div className="space-y-2 py-4">
                {/* Categories */}
                <Collapsible 
                  open={openSections.includes('categories')}
                  onOpenChange={() => toggleSection('categories')}
                >
                  <CollapsibleTrigger className="flex items-center justify-between w-full py-3 text-base font-medium">
                    <span>Categories</span>
                    <ChevronDown 
                      className={cn(
                        "h-5 w-5 text-muted-foreground transition-transform duration-200",
                        openSections.includes('categories') && "rotate-180"
                      )} 
                    />
                  </CollapsibleTrigger>
                  <CollapsibleContent className="space-y-1 pb-4">
                    {parentCategories.map(category => (
                      <div key={category.id}>
                        <button
                          onClick={() => onCategoryChange(category.id)}
                          className={cn(
                            "flex items-center justify-between w-full py-3 px-3 rounded-xl transition-all active:scale-[0.98]",
                            selectedCategories.includes(category.id) 
                              ? "bg-foreground text-background" 
                              : "bg-muted/50 hover:bg-muted"
                          )}
                        >
                          <span className="text-sm font-medium">{category.name}</span>
                          {selectedCategories.includes(category.id) && (
                            <Check className="h-4 w-4" />
                          )}
                        </button>
                        
                        {getCategoryChildren(category.id).length > 0 && (
                          <div className="ml-4 mt-1 space-y-1">
                            {getCategoryChildren(category.id).map(child => (
                              <button
                                key={child.id}
                                onClick={() => onCategoryChange(child.id)}
                                className={cn(
                                  "flex items-center justify-between w-full py-2.5 px-3 rounded-lg transition-all active:scale-[0.98]",
                                  selectedCategories.includes(child.id) 
                                    ? "bg-foreground/80 text-background" 
                                    : "bg-muted/30 hover:bg-muted/50"
                                )}
                              >
                                <span className="text-sm">{child.name}</span>
                                {selectedCategories.includes(child.id) && (
                                  <Check className="h-3.5 w-3.5" />
                                )}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </CollapsibleContent>
                </Collapsible>

                <Separator className="bg-border/50" />

                {/* Price Range */}
                <Collapsible 
                  open={openSections.includes('price')}
                  onOpenChange={() => toggleSection('price')}
                >
                  <CollapsibleTrigger className="flex items-center justify-between w-full py-3 text-base font-medium">
                    <span>Price Range</span>
                    <div className="flex items-center gap-2">
                      {(priceRange[0] > 0 || priceRange[1] < maxPrice) && (
                        <Badge variant="secondary" className="text-xs">
                          ${priceRange[0]} - ${priceRange[1]}
                        </Badge>
                      )}
                      <ChevronDown 
                        className={cn(
                          "h-5 w-5 text-muted-foreground transition-transform duration-200",
                          openSections.includes('price') && "rotate-180"
                        )} 
                      />
                    </div>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="pb-4 pt-2">
                    <div className="space-y-6 px-1">
                      <Slider
                        value={priceRange}
                        min={0}
                        max={maxPrice}
                        step={10}
                        onValueChange={(value) => onPriceChange(value as [number, number])}
                        className="w-full"
                      />
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1 px-4 py-2 bg-muted rounded-lg">
                          <span className="text-sm text-muted-foreground">$</span>
                          <span className="text-sm font-semibold">{priceRange[0]}</span>
                        </div>
                        <div className="h-px w-4 bg-border" />
                        <div className="flex items-center gap-1 px-4 py-2 bg-muted rounded-lg">
                          <span className="text-sm text-muted-foreground">$</span>
                          <span className="text-sm font-semibold">{priceRange[1]}</span>
                        </div>
                      </div>
                      {/* Quick Ranges */}
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { label: 'Under $50', range: [0, 50] as [number, number] },
                          { label: '$50 - $100', range: [50, 100] as [number, number] },
                          { label: '$100 - $200', range: [100, 200] as [number, number] },
                          { label: 'Over $200', range: [200, maxPrice] as [number, number] },
                        ].map(({ label, range }) => (
                          <button
                            key={label}
                            onClick={() => onPriceChange(range)}
                            className={cn(
                              "py-2.5 px-3 rounded-lg text-sm font-medium transition-all active:scale-[0.98]",
                              priceRange[0] === range[0] && priceRange[1] === range[1]
                                ? "bg-foreground text-background"
                                : "bg-muted hover:bg-muted/80"
                            )}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </CollapsibleContent>
                </Collapsible>

                {/* Dynamic Attributes */}
                {attributes.map((attr) => (
                  <div key={attr.name}>
                    <Separator className="bg-border/50" />
                    <Collapsible 
                      open={openSections.includes(attr.name)}
                      onOpenChange={() => toggleSection(attr.name)}
                    >
                      <CollapsibleTrigger className="flex items-center justify-between w-full py-3 text-base font-medium">
                        <div className="flex items-center gap-2">
                          {attr.icon || getAttributeIcon(attr.name)}
                          <span className="capitalize">{attr.name}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {(selectedAttributes[attr.name]?.length || 0) > 0 && (
                            <Badge variant="secondary" className="text-xs">
                              {selectedAttributes[attr.name]?.length}
                            </Badge>
                          )}
                          <ChevronDown 
                            className={cn(
                              "h-5 w-5 text-muted-foreground transition-transform duration-200",
                              openSections.includes(attr.name) && "rotate-180"
                            )} 
                          />
                        </div>
                      </CollapsibleTrigger>
                      <CollapsibleContent className="pb-4">
                        <div className="flex flex-wrap gap-2 pt-2">
                          {attr.values.map(({ value, count }) => (
                            <button
                              key={value}
                              onClick={() => onAttributeChange?.(attr.name, value)}
                              className={cn(
                                "py-2 px-4 rounded-full text-sm font-medium transition-all active:scale-[0.95]",
                                selectedAttributes[attr.name]?.includes(value)
                                  ? "bg-foreground text-background"
                                  : "bg-muted hover:bg-muted/80"
                              )}
                            >
                              {value}
                              {count !== undefined && (
                                <span className="ml-1.5 text-xs opacity-60">({count})</span>
                              )}
                            </button>
                          ))}
                        </div>
                      </CollapsibleContent>
                    </Collapsible>
                  </div>
                ))}
              </div>
            </ScrollArea>

            {/* Footer */}
            <div className="p-6 border-t border-border/50 bg-background safe-area-inset-bottom">
              <Button
                onClick={() => {
                  onApply();
                  onOpenChange(false);
                }}
                className="w-full h-12 text-sm font-medium"
              >
                Show {resultCount} {resultCount === 1 ? 'Result' : 'Results'}
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export default MobileFilterSheet;
