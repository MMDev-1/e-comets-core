import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FolderTree } from 'lucide-react';

interface Category {
  id: string;
  name: string;
  parent_id: string | null;
}

interface CategoryCheckboxListProps {
  categories: Category[];
  selectedCategories: string[];
  onChange: (selected: string[]) => void;
}

export function CategoryCheckboxList({
  categories,
  selectedCategories,
  onChange,
}: CategoryCheckboxListProps) {
  // Build hierarchical structure
  const rootCategories = categories.filter(c => !c.parent_id);
  const childCategories = categories.filter(c => c.parent_id);

  const getChildren = (parentId: string) => 
    childCategories.filter(c => c.parent_id === parentId);

  const toggleCategory = (categoryId: string) => {
    if (selectedCategories.includes(categoryId)) {
      onChange(selectedCategories.filter(id => id !== categoryId));
    } else {
      onChange([...selectedCategories, categoryId]);
    }
  };

  const renderCategory = (category: Category, depth: number = 0) => {
    const children = getChildren(category.id);
    const isChecked = selectedCategories.includes(category.id);

    return (
      <div key={category.id} style={{ marginLeft: depth * 16 }}>
        <div className="flex items-center gap-2 py-1.5">
          <Checkbox
            id={`cat-${category.id}`}
            checked={isChecked}
            onCheckedChange={() => toggleCategory(category.id)}
          />
          <Label
            htmlFor={`cat-${category.id}`}
            className="text-sm cursor-pointer font-normal"
          >
            {category.name}
          </Label>
        </div>
        {children.map(child => renderCategory(child, depth + 1))}
      </div>
    );
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <FolderTree className="h-4 w-4" />
          Categories
          {selectedCategories.length > 0 && (
            <Badge variant="secondary" className="ml-auto">
              {selectedCategories.length} selected
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {categories.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            No categories available
          </p>
        ) : (
          <div className="max-h-60 overflow-y-auto space-y-0.5">
            {rootCategories.map(cat => renderCategory(cat))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
