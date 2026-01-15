import { useState, useMemo } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader2, Check, Plus, Minus, Edit, AlertCircle } from 'lucide-react';
import { ThemeBuilderConfig } from '@/lib/themeBuilder';
import { cn } from '@/lib/utils';

interface PublishDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentConfig: ThemeBuilderConfig;
  savedConfig: ThemeBuilderConfig | null;
  onPublish: () => Promise<void>;
  publishing: boolean;
}

interface DiffItem {
  path: string;
  label: string;
  type: 'added' | 'removed' | 'changed';
  oldValue?: string;
  newValue?: string;
}

function getDiff(saved: any, current: any, path = '', label = ''): DiffItem[] {
  const diffs: DiffItem[] = [];
  
  if (saved === undefined && current !== undefined) {
    diffs.push({ path, label: label || path, type: 'added', newValue: JSON.stringify(current).slice(0, 50) });
    return diffs;
  }
  
  if (saved !== undefined && current === undefined) {
    diffs.push({ path, label: label || path, type: 'removed', oldValue: JSON.stringify(saved).slice(0, 50) });
    return diffs;
  }
  
  if (typeof saved !== typeof current) {
    diffs.push({ 
      path, 
      label: label || path, 
      type: 'changed', 
      oldValue: String(saved).slice(0, 30), 
      newValue: String(current).slice(0, 30) 
    });
    return diffs;
  }
  
  if (typeof saved === 'object' && saved !== null && current !== null) {
    if (Array.isArray(saved) && Array.isArray(current)) {
      if (saved.length !== current.length) {
        diffs.push({ 
          path, 
          label: label || path, 
          type: 'changed', 
          oldValue: `${saved.length} items`, 
          newValue: `${current.length} items` 
        });
      }
    } else {
      const allKeys = new Set([...Object.keys(saved), ...Object.keys(current)]);
      for (const key of allKeys) {
        const childPath = path ? `${path}.${key}` : key;
        const childLabel = formatLabel(key);
        diffs.push(...getDiff(saved[key], current[key], childPath, childLabel));
      }
    }
  } else if (saved !== current) {
    diffs.push({ 
      path, 
      label: label || path, 
      type: 'changed', 
      oldValue: String(saved).slice(0, 30), 
      newValue: String(current).slice(0, 30) 
    });
  }
  
  return diffs;
}

function formatLabel(key: string): string {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, str => str.toUpperCase())
    .replace(/\./g, ' → ');
}

function categorizeChanges(diffs: DiffItem[]) {
  const categories: Record<string, DiffItem[]> = {
    'Theme': [],
    'Colors': [],
    'Typography': [],
    'Layout': [],
    'Sections': [],
    'Features': [],
    'Other': [],
  };
  
  for (const diff of diffs) {
    if (diff.path.includes('themeId')) {
      categories['Theme'].push(diff);
    } else if (diff.path.includes('colors')) {
      categories['Colors'].push(diff);
    } else if (diff.path.includes('typography')) {
      categories['Typography'].push(diff);
    } else if (diff.path.includes('layout')) {
      categories['Layout'].push(diff);
    } else if (diff.path.includes('sections') || diff.path.includes('pages')) {
      categories['Sections'].push(diff);
    } else if (diff.path.includes('features')) {
      categories['Features'].push(diff);
    } else {
      categories['Other'].push(diff);
    }
  }
  
  return Object.entries(categories).filter(([_, items]) => items.length > 0);
}

export function PublishDialog({ 
  open, 
  onOpenChange, 
  currentConfig, 
  savedConfig,
  onPublish,
  publishing,
}: PublishDialogProps) {
  const diffs = useMemo(() => {
    if (!savedConfig) {
      return [{ path: 'all', label: 'New Configuration', type: 'added' as const, newValue: 'First publish' }];
    }
    return getDiff(savedConfig, currentConfig);
  }, [savedConfig, currentConfig]);
  
  const categorizedChanges = useMemo(() => categorizeChanges(diffs), [diffs]);
  const hasChanges = diffs.length > 0;
  
  const handlePublish = async () => {
    await onPublish();
    onOpenChange(false);
  };
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Publish Theme Changes
            {hasChanges && (
              <Badge variant="secondary" className="ml-2">
                {diffs.length} change{diffs.length !== 1 ? 's' : ''}
              </Badge>
            )}
          </DialogTitle>
          <DialogDescription>
            Review the changes before publishing to your live store.
          </DialogDescription>
        </DialogHeader>
        
        {!hasChanges ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Check className="h-12 w-12 text-green-500 mb-3" />
            <p className="font-medium">No changes to publish</p>
            <p className="text-sm text-muted-foreground">Your theme is already up to date.</p>
          </div>
        ) : (
          <ScrollArea className="max-h-[400px] pr-4">
            <div className="space-y-4">
              {categorizedChanges.map(([category, items]) => (
                <div key={category} className="space-y-2">
                  <h4 className="text-sm font-medium flex items-center gap-2">
                    {category}
                    <Badge variant="outline" className="text-[10px]">
                      {items.length}
                    </Badge>
                  </h4>
                  <div className="space-y-1">
                    {items.slice(0, 5).map((diff, i) => (
                      <div 
                        key={`${diff.path}-${i}`}
                        className={cn(
                          'flex items-start gap-2 p-2 rounded-md text-xs',
                          diff.type === 'added' && 'bg-green-500/10 text-green-700 dark:text-green-400',
                          diff.type === 'removed' && 'bg-red-500/10 text-red-700 dark:text-red-400',
                          diff.type === 'changed' && 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
                        )}
                      >
                        {diff.type === 'added' && <Plus className="h-3.5 w-3.5 shrink-0 mt-0.5" />}
                        {diff.type === 'removed' && <Minus className="h-3.5 w-3.5 shrink-0 mt-0.5" />}
                        {diff.type === 'changed' && <Edit className="h-3.5 w-3.5 shrink-0 mt-0.5" />}
                        <div className="flex-1 min-w-0">
                          <span className="font-medium">{diff.label}</span>
                          {diff.type === 'changed' && (
                            <div className="text-[10px] opacity-80 mt-0.5">
                              <span className="line-through">{diff.oldValue}</span>
                              {' → '}
                              <span>{diff.newValue}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                    {items.length > 5 && (
                      <p className="text-[10px] text-muted-foreground pl-6">
                        +{items.length - 5} more changes
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
        
        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button 
            onClick={handlePublish} 
            disabled={!hasChanges || publishing}
          >
            {publishing ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Publishing...
              </>
            ) : (
              <>
                <Check className="h-4 w-4 mr-2" />
                Publish Changes
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
