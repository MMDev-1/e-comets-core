// V2 Section Settings Panel - Edit section properties
import React from 'react';
import { v2SectionRegistry, V2SectionConfig, SettingField } from '@/components/storefront/v2/registry';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { X, Monitor, Smartphone, Eye, EyeOff, Sparkles, Lock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ImageDropzone } from './ImageDropzone';

interface V2SectionSettingsPanelProps {
  section: V2SectionConfig;
  onUpdate: (section: V2SectionConfig) => void;
  onClose: () => void;
}

export function V2SectionSettingsPanel({
  section,
  onUpdate,
  onClose,
}: V2SectionSettingsPanelProps) {
  const def = v2SectionRegistry[section.type];

  const updateSetting = (key: string, value: unknown) => {
    onUpdate({
      ...section,
      settings: { ...section.settings, [key]: value },
    });
  };

  const renderField = (field: SettingField) => {
    const value = section.settings[field.key] ?? field.defaultValue;

    switch (field.type) {
      case 'text':
        return (
          <div key={field.key} className="space-y-2">
            <Label className="text-sm">{field.label}</Label>
            <Input
              value={String(value || '')}
              onChange={(e) => updateSetting(field.key, e.target.value)}
              placeholder={field.placeholder}
              className="h-9"
            />
            {field.helpText && (
              <p className="text-xs text-muted-foreground">{field.helpText}</p>
            )}
          </div>
        );

      case 'textarea':
        return (
          <div key={field.key} className="space-y-2">
            <Label className="text-sm">{field.label}</Label>
            <Textarea
              value={String(value || '')}
              onChange={(e) => updateSetting(field.key, e.target.value)}
              placeholder={field.placeholder}
              className="min-h-[80px] text-sm"
            />
            {field.helpText && (
              <p className="text-xs text-muted-foreground">{field.helpText}</p>
            )}
          </div>
        );

      case 'number':
        return (
          <div key={field.key} className="space-y-2">
            <Label className="text-sm">{field.label}</Label>
            <Input
              type="number"
              value={Number(value) || 0}
              onChange={(e) => updateSetting(field.key, parseInt(e.target.value))}
              min={field.min}
              max={field.max}
              step={field.step}
              className="h-9"
            />
          </div>
        );

      case 'select':
        return (
          <div key={field.key} className="space-y-2">
            <Label className="text-sm">{field.label}</Label>
            <Select
              value={String(value)}
              onValueChange={(v) => updateSetting(field.key, v)}
            >
              <SelectTrigger className="h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {field.options?.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        );

      case 'toggle':
        return (
          <div key={field.key} className="flex items-center justify-between py-2">
            <div>
              <Label className="text-sm">{field.label}</Label>
              {field.helpText && (
                <p className="text-xs text-muted-foreground">{field.helpText}</p>
              )}
            </div>
            <Switch
              checked={Boolean(value)}
              onCheckedChange={(v) => updateSetting(field.key, v)}
            />
          </div>
        );

      case 'range':
        return (
          <div key={field.key} className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-sm">{field.label}</Label>
              <span className="text-sm text-muted-foreground">{String(value)}</span>
            </div>
            <Slider
              value={[Number(value) || field.min || 0]}
              onValueChange={([v]) => updateSetting(field.key, v)}
              min={field.min}
              max={field.max}
              step={field.step}
            />
          </div>
        );

      case 'image':
        return (
          <div key={field.key} className="space-y-2">
            <Label className="text-sm">{field.label}</Label>
            <ImageDropzone
              value={String(value || '')}
              onChange={(url) => updateSetting(field.key, url)}
              onUpload={async () => null}
              uploading={false}
              placeholder="Upload or paste image URL"
            />
          </div>
        );

      case 'date':
        return (
          <div key={field.key} className="space-y-2">
            <Label className="text-sm">{field.label}</Label>
            <Input
              type="datetime-local"
              value={String(value || '')}
              onChange={(e) => updateSetting(field.key, e.target.value)}
              className="h-9"
            />
          </div>
        );

      case 'color':
        return (
          <div key={field.key} className="space-y-2">
            <Label className="text-sm">{field.label}</Label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={String(value || '#000000')}
                onChange={(e) => updateSetting(field.key, e.target.value)}
                className="w-10 h-9 rounded border cursor-pointer"
              />
              <Input
                value={String(value || '')}
                onChange={(e) => updateSetting(field.key, e.target.value)}
                placeholder="#000000"
                className="h-9 flex-1"
              />
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{def.icon}</span>
          <div>
            <h3 className="font-semibold">{def.name}</h3>
            <p className="text-xs text-muted-foreground">{def.description}</p>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8">
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Settings */}
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          {/* Visibility Settings */}
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-muted-foreground">Visibility</h4>
            
            <div className="flex items-center justify-between py-2">
              <div className="flex items-center gap-2">
                {section.enabled ? (
                  <Eye className="h-4 w-4 text-primary" />
                ) : (
                  <EyeOff className="h-4 w-4 text-muted-foreground" />
                )}
                <Label className="text-sm">Enabled</Label>
              </div>
              <Switch
                checked={section.enabled}
                onCheckedChange={(v) => onUpdate({ ...section, enabled: v })}
              />
            </div>

            <div className="flex items-center gap-4">
              <button
                onClick={() =>
                  onUpdate({ ...section, visibleOnDesktop: !section.visibleOnDesktop })
                }
                className={cn(
                  'flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors',
                  section.visibleOnDesktop
                    ? 'border-primary bg-primary/5 text-primary'
                    : 'border-border text-muted-foreground'
                )}
              >
                <Monitor className="h-4 w-4" />
                <span className="text-xs font-medium">Desktop</span>
              </button>
              <button
                onClick={() =>
                  onUpdate({ ...section, visibleOnMobile: !section.visibleOnMobile })
                }
                className={cn(
                  'flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors',
                  section.visibleOnMobile
                    ? 'border-primary bg-primary/5 text-primary'
                    : 'border-border text-muted-foreground'
                )}
              >
                <Smartphone className="h-4 w-4" />
                <span className="text-xs font-medium">Mobile</span>
              </button>
            </div>
          </div>

          <Separator />

          {/* Section-Specific Settings */}
          <div className="space-y-4">
            <h4 className="text-sm font-medium text-muted-foreground">Settings</h4>
            {def.settingsSchema.map(renderField)}
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}

export default V2SectionSettingsPanel;
