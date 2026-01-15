// Sticky Filter Sidebar for Product Listing
// Categories, price range, and attribute filters

import { useState } from 'react';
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
import { ChevronDown, X, Filter, RotateCcw } from 'lucide-react';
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
  values: string[];
}

interface ProductFilterSidebarProps {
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
  className?: string;
}

export function ProductFilterSidebar({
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
  className,
}: ProductFilterSidebarProps) {
  const [openSections, setOpenSections] = useState<string[]>(['categories', 'price']);

  const toggleSection = (section: string) => {
    setOpenSections(prev =>
      prev.includes(section) 
        ? prev.filter(s => s !== section) 
        : [...prev, section]
    );
  };

  // Group categories by parent
  const parentCategories = categories.filter(c => !c.parent_id);
  const childCategories = categories.filter(c => c.parent_id);

  const getCategoryChildren = (parentId: string) => 
    childCategories.filter(c => c.parent_id === parentId);

  return (
    <div className={cn(
      "sticky top-24 h-[calc(100vh-8rem)] flex flex-col bg-background",
      className
    )}>
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-border/50">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">Filters</span>
          {activeFiltersCount > 0 && (
            <Badge variant="secondary" className="h-5 px-1.5 text-xs">
              {activeFiltersCount}
            </Badge>
          )}
        </div>
        {activeFiltersCount > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearFilters}
            className="h-8 text-xs text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="h-3 w-3 mr-1" />
            Clear all
          </Button>
        )}
      </div>

      <ScrollArea className="flex-1 -mx-1 px-1">
        <div className="space-y-1 py-4">
          {/* Categories Filter */}
          <Collapsible 
            open={openSections.includes('categories')}
            onOpenChange={() => toggleSection('categories')}
          >
            <CollapsibleTrigger className="flex items-center justify-between w-full py-3 text-sm font-medium hover:text-foreground transition-colors">
              <span>Categories</span>
              <ChevronDown 
                className={cn(
                  "h-4 w-4 text-muted-foreground transition-transform duration-200",
                  openSections.includes('categories') && "rotate-180"
                )} 
              />
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-1 pb-4">
              {parentCategories.map(category => (
                <div key={category.id}>
                  <label
                    className={cn(
                      "flex items-center gap-3 py-2 px-2 rounded-lg cursor-pointer transition-colors",
                      "hover:bg-muted/50",
                      selectedCategories.includes(category.id) && "bg-muted"
                    )}
                  >
                    <Checkbox
                      checked={selectedCategories.includes(category.id)}
                      onCheckedChange={() => onCategoryChange(category.id)}
                      className="h-4 w-4"
                    />
                    <span className="flex-1 text-sm">{category.name}</span>
                    {category.productCount !== undefined && (
                      <span className="text-xs text-muted-foreground">
                        ({category.productCount})
                      </span>
                    )}
                  </label>
                  
                  {/* Child categories */}
                  {getCategoryChildren(category.id).length > 0 && (
                    <div className="ml-6 space-y-0.5">
                      {getCategoryChildren(category.id).map(child => (
                        <label
                          key={child.id}
                          className={cn(
                            "flex items-center gap-3 py-1.5 px-2 rounded-lg cursor-pointer transition-colors",
                            "hover:bg-muted/50",
                            selectedCategories.includes(child.id) && "bg-muted"
                          )}
                        >
                          <Checkbox
                            checked={selectedCategories.includes(child.id)}
                            onCheckedChange={() => onCategoryChange(child.id)}
                            className="h-3.5 w-3.5"
                          />
                          <span className="flex-1 text-sm text-muted-foreground">
                            {child.name}
                          </span>
                          {child.productCount !== undefined && (
                            <span className="text-xs text-muted-foreground/70">
                              ({child.productCount})
                            </span>
                          )}
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </CollapsibleContent>
          </Collapsible>

          <Separator className="bg-border/50" />

          {/* Price Range Filter */}
          <Collapsible 
            open={openSections.includes('price')}
            onOpenChange={() => toggleSection('price')}
          >
            <CollapsibleTrigger className="flex items-center justify-between w-full py-3 text-sm font-medium hover:text-foreground transition-colors">
              <span>Price Range</span>
              <ChevronDown 
                className={cn(
                  "h-4 w-4 text-muted-foreground transition-transform duration-200",
                  openSections.includes('price') && "rotate-180"
                )} 
              />
            </CollapsibleTrigger>
            <CollapsibleContent className="pb-4 pt-2">
              <div className="px-2 space-y-4">
                <Slider
                  value={priceRange}
                  min={0}
                  max={maxPrice}
                  step={10}
                  onValueChange={(value) => onPriceChange(value as [number, number])}
                  className="w-full"
                />
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-1">
                    <span className="text-muted-foreground">$</span>
                    <span className="font-medium">{priceRange[0]}</span>
                  </div>
                  <div className="text-muted-foreground text-xs">to</div>
                  <div className="flex items-center gap-1">
                    <span className="text-muted-foreground">$</span>
                    <span className="font-medium">{priceRange[1]}</span>
                  </div>
                </div>
                {/* Quick price ranges */}
                <div className="flex flex-wrap gap-2">
                  {[
                    { label: 'Under $50', range: [0, 50] as [number, number] },
                    { label: '$50 - $100', range: [50, 100] as [number, number] },
                    { label: '$100 - $200', range: [100, 200] as [number, number] },
                    { label: 'Over $200', range: [200, maxPrice] as [number, number] },
                  ].map(({ label, range }) => (
                    <Badge
                      key={label}
                      variant={
                        priceRange[0] === range[0] && priceRange[1] === range[1]
                          ? 'default'
                          : 'outline'
                      }
                      className="cursor-pointer text-xs"
                      onClick={() => onPriceChange(range)}
                    >
                      {label}
                    </Badge>
                  ))}
                </div>
              </div>
            </CollapsibleContent>
          </Collapsible>

          {/* Dynamic Attribute Filters */}
          {attributes.map((attr, idx) => (
            <div key={attr.name}>
              <Separator className="bg-border/50" />
              <Collapsible 
                open={openSections.includes(attr.name)}
                onOpenChange={() => toggleSection(attr.name)}
              >
                <CollapsibleTrigger className="flex items-center justify-between w-full py-3 text-sm font-medium hover:text-foreground transition-colors capitalize">
                  <span>{attr.name}</span>
                  <div className="flex items-center gap-2">
                    {(selectedAttributes[attr.name]?.length || 0) > 0 && (
                      <Badge variant="secondary" className="h-5 px-1.5 text-xs">
                        {selectedAttributes[attr.name]?.length}
                      </Badge>
                    )}
                    <ChevronDown 
                      className={cn(
                        "h-4 w-4 text-muted-foreground transition-transform duration-200",
                        openSections.includes(attr.name) && "rotate-180"
                      )} 
                    />
                  </div>
                </CollapsibleTrigger>
                <CollapsibleContent className="space-y-1 pb-4">
                  {attr.values.map(value => (
                    <label
                      key={value}
                      className={cn(
                        "flex items-center gap-3 py-2 px-2 rounded-lg cursor-pointer transition-colors",
                        "hover:bg-muted/50",
                        selectedAttributes[attr.name]?.includes(value) && "bg-muted"
                      )}
                    >
                      <Checkbox
                        checked={selectedAttributes[attr.name]?.includes(value) || false}
                        onCheckedChange={() => onAttributeChange?.(attr.name, value)}
                        className="h-4 w-4"
                      />
                      <span className="flex-1 text-sm capitalize">{value}</span>
                    </label>
                  ))}
                </CollapsibleContent>
              </Collapsible>
            </div>
          ))}
        </div>
      </ScrollArea>

      {/* Active Filters Summary */}
      {activeFiltersCount > 0 && (
        <div className="pt-4 border-t border-border/50 space-y-3">
          <div className="flex flex-wrap gap-2">
            {selectedCategories.map(catId => {
              const cat = categories.find(c => c.id === catId);
              if (!cat) return null;
              return (
                <Badge 
                  key={catId} 
                  variant="secondary"
                  className="gap-1 pr-1"
                >
                  {cat.name}
                  <button
                    onClick={() => onCategoryChange(catId)}
                    className="ml-1 p-0.5 rounded-full hover:bg-background/50"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              );
            })}
            {(priceRange[0] > 0 || priceRange[1] < maxPrice) && (
              <Badge variant="secondary" className="gap-1 pr-1">
                ${priceRange[0]} - ${priceRange[1]}
                <button
                  onClick={() => onPriceChange([0, maxPrice])}
                  className="ml-1 p-0.5 rounded-full hover:bg-background/50"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default ProductFilterSidebar;
