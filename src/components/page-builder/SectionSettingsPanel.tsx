// Section Settings Panel
// Right panel for editing section content

import React from 'react';
import { X, Sparkles, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import {
  BusinessType,
  SectionInstance,
  getSectionsForBusinessType,
  SettingsField,
} from '@/lib/business-types';
import { DynamicIcon } from './DynamicIcon';

interface SectionSettingsPanelProps {
  section: SectionInstance | undefined;
  businessType: BusinessType;
  onUpdateSettings: (settings: Record<string, unknown>) => void;
  onClose: () => void;
}

export function SectionSettingsPanel({
  section,
  businessType,
  onUpdateSettings,
  onClose,
}: SectionSettingsPanelProps) {
  if (!section) {
    return (
      <div className="w-80 border-l bg-card flex flex-col shrink-0">
        <div className="flex-1 flex items-center justify-center p-8 text-center">
          <div>
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <DynamicIcon name="MousePointer" className="h-5 w-5 text-muted-foreground" />
            </div>
            <h3 className="font-medium mb-1">No Section Selected</h3>
            <p className="text-sm text-muted-foreground">
              Click on a section in the preview or sidebar to edit its settings
            </p>
          </div>
        </div>
      </div>
    );
  }

  const sectionDefs = getSectionsForBusinessType(businessType);
  const definition = sectionDefs.find(s => s.type === section.type);

  if (!definition) {
    return (
      <div className="w-80 border-l bg-card flex flex-col shrink-0">
        <div className="flex-1 flex items-center justify-center p-8 text-center">
          <p className="text-muted-foreground">Section definition not found</p>
        </div>
      </div>
    );
  }

  const handleFieldChange = (key: string, value: unknown) => {
    onUpdateSettings({ [key]: value });
  };

  return (
    <div className="w-80 border-l bg-card flex flex-col shrink-0">
      {/* Header */}
      <div className="p-4 border-b flex items-center justify-between">
        <div className="flex items-center gap-2">
          <DynamicIcon name={definition.icon} className="h-4 w-4" />
          <span className="font-medium">{definition.name}</span>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Settings */}
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-6">
          {definition.settingsSchema.map((field) => (
            <SettingsFieldRenderer
              key={field.key}
              field={field}
              value={section.settings[field.key]}
              onChange={(value) => handleFieldChange(field.key, value)}
            />
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}

// Field Renderer Component
function SettingsFieldRenderer({
  field,
  value,
  onChange,
}: {
  field: SettingsField;
  value: unknown;
  onChange: (value: unknown) => void;
}) {
  const renderField = () => {
    switch (field.type) {
      case 'text':
        return (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>{field.label}</Label>
              {field.aiAssisted && (
                <Button variant="ghost" size="sm" className="h-6 px-2 text-xs gap-1">
                  <Sparkles className="h-3 w-3" />
                  AI
                </Button>
              )}
            </div>
            <Input
              value={(value as string) || ''}
              onChange={(e) => onChange(e.target.value)}
              placeholder={field.placeholder}
            />
            {field.helpText && (
              <p className="text-xs text-muted-foreground">{field.helpText}</p>
            )}
          </div>
        );

      case 'textarea':
        return (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>{field.label}</Label>
              {field.aiAssisted && (
                <Button variant="ghost" size="sm" className="h-6 px-2 text-xs gap-1">
                  <Sparkles className="h-3 w-3" />
                  AI
                </Button>
              )}
            </div>
            <Textarea
              value={(value as string) || ''}
              onChange={(e) => onChange(e.target.value)}
              placeholder={field.placeholder}
              rows={4}
            />
          </div>
        );

      case 'number':
        return (
          <div className="space-y-2">
            <Label>{field.label}</Label>
            <Input
              type="number"
              value={String((value as number) ?? (field.defaultValue as number) ?? '')}
              onChange={(e) => onChange(parseInt(e.target.value, 10))}
              min={field.min}
              max={field.max}
            />
          </div>
        );

      case 'select':
        return (
          <div className="space-y-2">
            <Label>{field.label}</Label>
            <Select
              value={(value as string) || (field.defaultValue as string)}
              onValueChange={onChange}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {field.options?.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        );

      case 'toggle':
        return (
          <div className="flex items-center justify-between">
            <Label>{field.label}</Label>
            <Switch
              checked={(value as boolean) ?? (field.defaultValue as boolean)}
              onCheckedChange={onChange}
            />
          </div>
        );

      case 'range':
        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>{field.label}</Label>
              <span className="text-sm text-muted-foreground">{(value as number) ?? (field.defaultValue as number)}%</span>
            </div>
            <Slider
              value={[value as number || field.defaultValue as number]}
              onValueChange={([v]) => onChange(v)}
              min={field.min || 0}
              max={field.max || 100}
              step={1}
            />
          </div>
        );

      case 'image':
        return (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>{field.label}</Label>
              {field.aiAssisted && (
                <Button variant="ghost" size="sm" className="h-6 px-2 text-xs gap-1">
                  <Sparkles className="h-3 w-3" />
                  AI
                </Button>
              )}
            </div>
            <div className="space-y-2">
              {value ? (
                <div className="relative aspect-video rounded-lg overflow-hidden bg-muted">
                  <img 
                    src={value as string} 
                    alt="Preview" 
                    className="w-full h-full object-cover"
                  />
                  <Button
                    variant="secondary"
                    size="sm"
                    className="absolute bottom-2 right-2"
                    onClick={() => onChange('')}
                  >
                    Remove
                  </Button>
                </div>
              ) : (
                <div 
                  className="aspect-video rounded-lg border-2 border-dashed flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-primary/50 transition-colors"
                >
                  <ImageIcon className="h-8 w-8 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Upload image</span>
                </div>
              )}
              <Input
                placeholder="Or paste image URL"
                value={(value as string) || ''}
                onChange={(e) => onChange(e.target.value)}
              />
            </div>
          </div>
        );

      case 'color':
        return (
          <div className="space-y-2">
            <Label>{field.label}</Label>
            <div className="flex gap-2">
              <input
                type="color"
                value={(value as string) || '#000000'}
                onChange={(e) => onChange(e.target.value)}
                className="h-10 w-12 rounded cursor-pointer"
              />
              <Input
                value={(value as string) || ''}
                onChange={(e) => onChange(e.target.value)}
                placeholder="#000000"
                className="flex-1"
              />
            </div>
          </div>
        );

      case 'products':
      case 'categories':
        return (
          <div className="space-y-2">
            <Label>{field.label}</Label>
            <Button variant="outline" className="w-full justify-start" type="button">
              Select {field.type === 'products' ? 'Products' : 'Categories'}
            </Button>
            <p className="text-xs text-muted-foreground">
              {Array.isArray(value) ? `${(value as string[]).length} selected` : 'None selected'}
            </p>
          </div>
        );

      default:
        return (
          <div className="space-y-2">
            <Label>{field.label}</Label>
            <Input
              value={(value as string) || ''}
              onChange={(e) => onChange(e.target.value)}
            />
          </div>
        );
    }
  };

  return renderField();
}

export default SectionSettingsPanel;
