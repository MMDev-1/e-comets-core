// Business Type Selector Modal
// Step 1 of the guided flow - select business type

import React from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { BusinessType, getAllBusinessTypes } from '@/lib/business-types';
import { DynamicIcon } from './DynamicIcon';

interface BusinessTypeSelectorProps {
  currentType: BusinessType;
  onSelect: (type: BusinessType) => void;
  onClose: () => void;
}

export function BusinessTypeSelector({
  currentType,
  onSelect,
  onClose,
}: BusinessTypeSelectorProps) {
  const businessTypes = getAllBusinessTypes();

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="text-2xl">Choose Your Business Type</DialogTitle>
          <DialogDescription>
            Select the type that best describes your store. This will customize your sections, themes, and AI suggestions.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 py-4">
          {businessTypes.map((config) => (
            <button
              key={config.id}
              onClick={() => onSelect(config.id)}
              className={cn(
                'relative flex flex-col items-start gap-3 p-4 rounded-xl border-2 transition-all text-left hover:border-primary/50',
                currentType === config.id
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:bg-muted/50'
              )}
            >
              {currentType === config.id && (
                <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                  <DynamicIcon name="Check" className="h-3 w-3 text-primary-foreground" />
                </div>
              )}

              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: config.color }}
              >
                <DynamicIcon name={config.icon} className="h-6 w-6 text-white" />
              </div>

              <div>
                <h3 className="font-semibold">{config.name}</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  {config.description}
                </p>
              </div>

              <div className="flex flex-wrap gap-1 mt-1">
                {config.inspirations.slice(0, 2).map((brand) => (
                  <span
                    key={brand}
                    className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground"
                  >
                    {brand}
                  </span>
                ))}
                {config.inspirations.length > 2 && (
                  <span className="text-xs text-muted-foreground">
                    +{config.inspirations.length - 2} more
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default BusinessTypeSelector;
