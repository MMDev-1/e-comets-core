// Category Picker Component for PageBuilder
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter 
} from '@/components/ui/dialog';
import { Search, Folder, X, Check, Grid3X3 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Category {
  id: string;
  name: string;
  slug: string;
  image_url: string | null;
  parent_id: string | null;
  is_active: boolean;
}

interface CategoryPickerProps {
  storeId: string;
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  maxSelection?: number;
  label?: string;
  allowMultiple?: boolean;
}

export function CategoryPicker({
  storeId,
  selectedIds,
  onChange,
  maxSelection = 20,
  label = 'Select Categories',
  allowMultiple = true,
}: CategoryPickerProps) {
  const [open, setOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [tempSelected, setTempSelected] = useState<string[]>(selectedIds);

  useEffect(() => {
    if (open) {
      fetchCategories();
      setTempSelected(selectedIds);
    }
  }, [open, storeId]);

  const fetchCategories = async () => {
    if (!storeId) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('id, name, slug, image_url, parent_id, is_active')
        .eq('store_id', storeId)
        .eq('is_active', true)
        .order('name');
      
      if (!error && data) {
        setCategories(data);
      }
    } catch (err) {
      console.error('Error fetching categories:', err);
    }
    setLoading(false);
  };

  const filteredCategories = categories.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  // Build hierarchy for display
  const rootCategories = filteredCategories.filter(c => !c.parent_id);
  const getChildren = (parentId: string) => filteredCategories.filter(c => c.parent_id === parentId);

  const toggleCategory = (id: string) => {
    if (!allowMultiple) {
      setTempSelected([id]);
      return;
    }
    
    if (tempSelected.includes(id)) {
      setTempSelected(tempSelected.filter(s => s !== id));
    } else if (tempSelected.length < maxSelection) {
      setTempSelected([...tempSelected, id]);
    }
  };

  const handleConfirm = () => {
    onChange(tempSelected);
    setOpen(false);
  };

  const selectedCategories = categories.filter(c => selectedIds.includes(c.id));

  const renderCategory = (category: Category, level: number = 0) => {
    const isSelected = tempSelected.includes(category.id);
    const children = getChildren(category.id);
    
    return (
      <div key={category.id}>
        <div
          className={cn(
            "flex items-center gap-3 p-3 cursor-pointer hover:bg-muted/50 transition-colors",
            isSelected && "bg-primary/5"
          )}
          style={{ paddingLeft: `${12 + level * 20}px` }}
          onClick={() => toggleCategory(category.id)}
        >
          <Checkbox
            checked={isSelected}
            onCheckedChange={() => toggleCategory(category.id)}
          />
          <div className="h-10 w-10 rounded-md bg-muted flex items-center justify-center overflow-hidden flex-shrink-0">
            {category.image_url ? (
              <img src={category.image_url} alt="" className="h-full w-full object-cover" />
            ) : (
              <Folder className="h-4 w-4 text-muted-foreground" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sm truncate">{category.name}</p>
            {level > 0 && (
              <p className="text-xs text-muted-foreground">Subcategory</p>
            )}
          </div>
          {isSelected && (
            <Check className="h-4 w-4 text-primary flex-shrink-0" />
          )}
        </div>
        {children.map(child => renderCategory(child, level + 1))}
      </div>
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-medium">{label}</Label>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" className="h-8">
              <Grid3X3 className="h-3.5 w-3.5 mr-1.5" />
              {allowMultiple ? 'Select Categories' : 'Select Category'}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[80vh]">
            <DialogHeader>
              <DialogTitle>{allowMultiple ? 'Select Categories' : 'Select Category'}</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search categories..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
              
              {allowMultiple && (
                <div className="text-xs text-muted-foreground">
                  {tempSelected.length}/{maxSelection} selected
                </div>
              )}
              
              <ScrollArea className="h-[350px] border rounded-lg">
                {loading ? (
                  <div className="p-8 text-center text-muted-foreground">Loading categories...</div>
                ) : rootCategories.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground">No categories found</div>
                ) : (
                  <div className="divide-y">
                    {rootCategories.map(cat => renderCategory(cat, 0))}
                  </div>
                )}
              </ScrollArea>
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button onClick={handleConfirm}>
                Confirm {allowMultiple ? `(${tempSelected.length})` : ''}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Selected Categories Preview */}
      {selectedCategories.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {selectedCategories.map((category) => (
            <div
              key={category.id}
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-muted rounded-md text-sm"
            >
              {category.image_url ? (
                <img src={category.image_url} alt="" className="h-5 w-5 rounded object-cover" />
              ) : (
                <Folder className="h-4 w-4 text-muted-foreground" />
              )}
              <span className="truncate max-w-[120px]">{category.name}</span>
              <Button
                variant="ghost"
                size="icon"
                className="h-5 w-5 ml-1"
                onClick={() => onChange(selectedIds.filter(id => id !== category.id))}
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-3 border-2 border-dashed rounded-lg text-center">
          <p className="text-sm text-muted-foreground">No categories selected</p>
          <p className="text-xs text-muted-foreground mt-1">
            {allowMultiple ? 'All categories will be shown' : 'Select a specific category'}
          </p>
        </div>
      )}
    </div>
  );
}
