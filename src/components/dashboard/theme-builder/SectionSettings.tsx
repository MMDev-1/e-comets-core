// Section Settings Panel - Right sidebar for editing section properties
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { cn } from '@/lib/utils';
import {
  v2SectionRegistry,
  V2SectionConfig,
} from '@/components/storefront/v2/registry';
import {
  X,
  ChevronDown,
  Settings,
  Palette,
  Layout,
  Type,
  Image,
  Link,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Monitor,
  Tablet,
  Smartphone,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';

interface SectionSettingsPanelProps {
  section: V2SectionConfig | null;
  onUpdate: (section: V2SectionConfig) => void;
  onClose: () => void;
}

// Setting Field Components
function TextField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="space-y-2">
      <Label className="text-sm">{label}</Label>
      <Input
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </div>
  );
}

function TextareaField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="space-y-2">
      <Label className="text-sm">{label}</Label>
      <Textarea
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={3}
      />
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="space-y-2">
      <Label className="text-sm">{label}</Label>
      <Select value={value || ''} onValueChange={onChange}>
        <SelectTrigger>
          <SelectValue placeholder="Select..." />
        </SelectTrigger>
        <SelectContent>
          {options.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function NumberField({
  label,
  value,
  onChange,
  min,
  max,
  step,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label className="text-sm">{label}</Label>
        <span className="text-xs text-muted-foreground">{value}</span>
      </div>
      <Slider
        value={[value || 0]}
        onValueChange={([v]) => onChange(v)}
        min={min || 0}
        max={max || 100}
        step={step || 1}
      />
    </div>
  );
}

function SwitchField({
  label,
  description,
  value,
  onChange,
}: {
  label: string;
  description?: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="space-y-0.5">
        <Label className="text-sm">{label}</Label>
        {description && (
          <p className="text-xs text-muted-foreground">{description}</p>
        )}
      </div>
      <Switch checked={value || false} onCheckedChange={onChange} />
    </div>
  );
}

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const presetColors = [
    '#000000', '#ffffff', '#ef4444', '#f97316', '#eab308',
    '#22c55e', '#14b8a6', '#3b82f6', '#8b5cf6', '#ec4899',
  ];

  return (
    <div className="space-y-2">
      <Label className="text-sm">{label}</Label>
      <div className="flex items-center gap-2">
        <div className="flex gap-1">
          {presetColors.map((color) => (
            <button
              key={color}
              onClick={() => onChange(color)}
              className={cn(
                'w-6 h-6 rounded border-2 transition-all',
                value === color
                  ? 'border-primary ring-2 ring-primary/20'
                  : 'border-border hover:scale-110'
              )}
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
        <Input
          type="color"
          value={value || '#000000'}
          onChange={(e) => onChange(e.target.value)}
          className="w-10 h-8 p-0 border-0 cursor-pointer"
        />
      </div>
    </div>
  );
}

function ImageField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-2">
      <Label className="text-sm">{label}</Label>
      {value ? (
        <div className="relative group">
          <img
            src={value}
            alt="Preview"
            className="w-full h-32 object-cover rounded-lg border"
          />
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center gap-2">
            <Button size="sm" variant="secondary">
              <Upload className="h-4 w-4 mr-1" />
              Replace
            </Button>
            <Button
              size="sm"
              variant="destructive"
              onClick={() => onChange('')}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ) : (
        <div className="border-2 border-dashed rounded-lg p-6 text-center hover:border-primary/50 transition-colors cursor-pointer">
          <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Click to upload</p>
          <p className="text-xs text-muted-foreground">or drag and drop</p>
        </div>
      )}
      <Input
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Or enter image URL..."
        className="text-xs"
      />
    </div>
  );
}

function AlignmentField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-2">
      <Label className="text-sm">{label}</Label>
      <div className="flex gap-1 bg-muted rounded-lg p-1">
        {[
          { id: 'left', icon: AlignLeft },
          { id: 'center', icon: AlignCenter },
          { id: 'right', icon: AlignRight },
        ].map((opt) => (
          <button
            key={opt.id}
            onClick={() => onChange(opt.id)}
            className={cn(
              'flex-1 py-1.5 rounded transition-colors',
              value === opt.id
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <opt.icon className="h-4 w-4 mx-auto" />
          </button>
        ))}
      </div>
    </div>
  );
}

// Setting Group Component
function SettingGroup({
  title,
  icon: Icon,
  children,
  defaultOpen = true,
}: {
  title: string;
  icon?: React.ElementType;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <CollapsibleTrigger className="flex items-center justify-between w-full py-3 px-4 hover:bg-muted transition-colors">
        <div className="flex items-center gap-2">
          {Icon && <Icon className="h-4 w-4 text-muted-foreground" />}
          <span className="text-sm font-medium">{title}</span>
        </div>
        <ChevronDown
          className={cn(
            'h-4 w-4 transition-transform',
            isOpen && 'rotate-180'
          )}
        />
      </CollapsibleTrigger>
      <CollapsibleContent className="px-4 pb-4 space-y-4">
        {children}
      </CollapsibleContent>
    </Collapsible>
  );
}

export function SectionSettingsPanel({
  section,
  onUpdate,
  onClose,
}: SectionSettingsPanelProps) {
  if (!section) {
    return (
      <div className="h-full flex items-center justify-center text-muted-foreground p-8 text-center">
        <div>
          <Settings className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p className="font-medium">No section selected</p>
          <p className="text-sm">Click on a section to edit its settings</p>
        </div>
      </div>
    );
  }

  const def = v2SectionRegistry[section.type];

  const updateSetting = (key: string, value: unknown) => {
    onUpdate({
      ...section,
      settings: {
        ...section.settings,
        [key]: value,
      },
    });
  };

  // Simple settings rendering without complex schema
  const renderBasicSettings = () => {
    return (
      <div className="space-y-4">
        <TextField
          label="Section Title"
          value={section.settings?.title as string || ''}
          onChange={(v) => updateSetting('title', v)}
          placeholder="Enter title..."
        />
        <TextareaField
          label="Description"
          value={section.settings?.subtitle as string || ''}
          onChange={(v) => updateSetting('subtitle', v)}
          placeholder="Enter description..."
        />
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col bg-card border-l">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{def.icon}</span>
          <div>
            <h3 className="font-semibold">{def.name}</h3>
            <p className="text-xs text-muted-foreground">{def.category}</p>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Settings */}
      <ScrollArea className="flex-1">
        <Tabs defaultValue="content" className="w-full">
          <TabsList className="w-full justify-start px-4 pt-4">
            <TabsTrigger value="content" className="text-xs">Content</TabsTrigger>
            <TabsTrigger value="style" className="text-xs">Style</TabsTrigger>
            <TabsTrigger value="layout" className="text-xs">Layout</TabsTrigger>
          </TabsList>

          <TabsContent value="content" className="mt-0">
            <div className="divide-y">
              <SettingGroup title="Content" icon={Type}>
                {renderBasicSettings()}
            </div>
          </TabsContent>

          <TabsContent value="style" className="mt-0">
            <div className="divide-y">
              <SettingGroup title="Colors" icon={Palette}>
                <ColorField
                  label="Background Color"
                  value={section.settings?.backgroundColor as string || ''}
                  onChange={(v) => updateSetting('backgroundColor', v)}
                />
                <ColorField
                  label="Text Color"
                  value={section.settings?.textColor as string || ''}
                  onChange={(v) => updateSetting('textColor', v)}
                />
              </SettingGroup>

              <SettingGroup title="Spacing" icon={Layout} defaultOpen={false}>
                <NumberField
                  label="Padding Top"
                  value={section.settings?.paddingTop as number || 48}
                  onChange={(v) => updateSetting('paddingTop', v)}
                  min={0}
                  max={200}
                />
                <NumberField
                  label="Padding Bottom"
                  value={section.settings?.paddingBottom as number || 48}
                  onChange={(v) => updateSetting('paddingBottom', v)}
                  min={0}
                  max={200}
                />
              </SettingGroup>

              {groupedSettings.appearance.map(({ key, setting }) =>
                renderSettingField(key, setting)
              )}
            </div>
          </TabsContent>

          <TabsContent value="layout" className="mt-0">
            <div className="divide-y">
              <SettingGroup title="Desktop Layout" icon={Monitor}>
                <SelectField
                  label="Container Width"
                  value={section.settings?.containerWidth as string || 'default'}
                  onChange={(v) => updateSetting('containerWidth', v)}
                  options={[
                    { value: 'full', label: 'Full Width' },
                    { value: 'default', label: 'Default (1280px)' },
                    { value: 'narrow', label: 'Narrow (960px)' },
                  ]}
                />
                <AlignmentField
                  label="Content Alignment"
                  value={section.settings?.contentAlignment as string || 'center'}
                  onChange={(v) => updateSetting('contentAlignment', v)}
                />
              </SettingGroup>

              <SettingGroup title="Mobile Layout" icon={Smartphone} defaultOpen={false}>
                <SwitchField
                  label="Show on Mobile"
                  description="Toggle visibility on mobile devices"
                  value={section.settings?.showOnMobile as boolean ?? true}
                  onChange={(v) => updateSetting('showOnMobile', v)}
                />
              </SettingGroup>

              {groupedSettings.layout.map(({ key, setting }) =>
                renderSettingField(key, setting)
              )}
            </div>
          </TabsContent>
        </Tabs>

        {/* Animations section */}
        <div className="border-t mt-4">
          <SettingGroup title="Animations" icon={Settings} defaultOpen={false}>
            <SelectField
              label="Image Behavior"
              value={section.settings?.imageBehavior as string || 'none'}
              onChange={(v) => updateSetting('imageBehavior', v)}
              options={[
                { value: 'none', label: 'None' },
                { value: 'zoom', label: 'Zoom on Hover' },
                { value: 'parallax', label: 'Parallax' },
                { value: 'fade', label: 'Fade In' },
              ]}
            />
          </SettingGroup>
        </div>

        {/* Danger zone */}
        <div className="p-4 border-t">
          <Button
            variant="ghost"
            size="sm"
            className="text-destructive hover:text-destructive hover:bg-destructive/10 w-full"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Remove section
          </Button>
        </div>
      </ScrollArea>
    </div>
  );
}
