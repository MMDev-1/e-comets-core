// Homepage Template Manager - Save, Load, Export Templates
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Save, FolderOpen, Download, Upload, Trash2, MoreVertical,
  FileJson, Copy, Check, BookMarked, Layers, Clock
} from 'lucide-react';
import { SectionConfig } from '@/lib/pageBuilderConfig';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';

export interface HomepageTemplate {
  id: string;
  name: string;
  description: string;
  sections: SectionConfig[];
  themeColors?: Record<string, string>;
  createdAt: string;
  updatedAt: string;
  thumbnail?: string;
}

interface TemplateManagerProps {
  currentSections: SectionConfig[];
  currentColors?: Record<string, string>;
  templates: HomepageTemplate[];
  onSaveTemplate: (template: Omit<HomepageTemplate, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onLoadTemplate: (template: HomepageTemplate) => void;
  onDeleteTemplate: (templateId: string) => void;
  onImportTemplate: (template: HomepageTemplate) => void;
}

export function TemplateManager({
  currentSections,
  currentColors,
  templates,
  onSaveTemplate,
  onLoadTemplate,
  onDeleteTemplate,
  onImportTemplate,
}: TemplateManagerProps) {
  const [saveOpen, setSaveOpen] = useState(false);
  const [loadOpen, setLoadOpen] = useState(false);
  const [templateName, setTemplateName] = useState('');
  const [templateDescription, setTemplateDescription] = useState('');
  const [includeColors, setIncludeColors] = useState(true);
  const { toast } = useToast();

  const handleSave = () => {
    if (!templateName.trim()) {
      toast({
        variant: 'destructive',
        title: 'Name Required',
        description: 'Please enter a name for your template.',
      });
      return;
    }

    onSaveTemplate({
      name: templateName.trim(),
      description: templateDescription.trim(),
      sections: currentSections,
      themeColors: includeColors ? currentColors : undefined,
    });

    setTemplateName('');
    setTemplateDescription('');
    setSaveOpen(false);
    toast({
      title: 'Template Saved',
      description: `"${templateName}" has been saved to your templates.`,
    });
  };

  const handleExport = (template: HomepageTemplate) => {
    const exportData = {
      version: '1.0',
      type: 'ecomets-homepage-template',
      template: {
        name: template.name,
        description: template.description,
        sections: template.sections,
        themeColors: template.themeColors,
      },
      exportedAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${template.name.toLowerCase().replace(/\s+/g, '-')}-template.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: 'Template Exported',
      description: 'Template has been downloaded as JSON file.',
    });
  };

  const handleExportCurrent = () => {
    const exportData = {
      version: '1.0',
      type: 'ecomets-homepage-template',
      template: {
        name: 'Current Homepage',
        description: 'Exported homepage layout',
        sections: currentSections,
        themeColors: currentColors,
      },
      exportedAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `homepage-${format(new Date(), 'yyyy-MM-dd')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: 'Homepage Exported',
      description: 'Current homepage layout has been exported.',
    });
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      try {
        const text = await file.text();
        const data = JSON.parse(text);

        if (data.type !== 'ecomets-homepage-template' || !data.template) {
          throw new Error('Invalid template format');
        }

        const importedTemplate: HomepageTemplate = {
          id: `imported-${Date.now()}`,
          name: data.template.name || 'Imported Template',
          description: data.template.description || '',
          sections: data.template.sections || [],
          themeColors: data.template.themeColors,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        onImportTemplate(importedTemplate);
        toast({
          title: 'Template Imported',
          description: `"${importedTemplate.name}" has been imported.`,
        });
      } catch (err) {
        toast({
          variant: 'destructive',
          title: 'Import Failed',
          description: 'Could not read template file. Please check the format.',
        });
      }
    };
    input.click();
  };

  return (
    <div className="space-y-4">
      {/* Action Buttons */}
      <div className="flex gap-2">
        <Dialog open={saveOpen} onOpenChange={setSaveOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" className="flex-1">
              <Save className="h-4 w-4 mr-1.5" />
              Save Template
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Save Homepage Template</DialogTitle>
              <DialogDescription>
                Save your current homepage layout as a reusable template.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Template Name</Label>
                <Input
                  value={templateName}
                  onChange={(e) => setTemplateName(e.target.value)}
                  placeholder="e.g., Summer Sale Layout"
                />
              </div>
              <div className="space-y-2">
                <Label>Description (Optional)</Label>
                <Textarea
                  value={templateDescription}
                  onChange={(e) => setTemplateDescription(e.target.value)}
                  placeholder="Describe this template..."
                  rows={2}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label className="text-sm">Include theme colors</Label>
                <input
                  type="checkbox"
                  checked={includeColors}
                  onChange={(e) => setIncludeColors(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300"
                />
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground">
                  This will save {currentSections.length} section{currentSections.length !== 1 ? 's' : ''} as a template.
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setSaveOpen(false)}>Cancel</Button>
              <Button onClick={handleSave}>
                <Save className="h-4 w-4 mr-1.5" />
                Save Template
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Button variant="outline" size="sm" onClick={handleExportCurrent}>
          <Download className="h-4 w-4 mr-1.5" />
          Export
        </Button>

        <Button variant="outline" size="sm" onClick={handleImport}>
          <Upload className="h-4 w-4 mr-1.5" />
          Import
        </Button>
      </div>

      {/* Saved Templates */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-medium">Saved Templates</Label>
          <Badge variant="secondary">{templates.length}</Badge>
        </div>

        {templates.length === 0 ? (
          <div className="p-6 border-2 border-dashed rounded-lg text-center">
            <BookMarked className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">No templates saved yet</p>
            <p className="text-xs text-muted-foreground mt-1">
              Save your current layout to reuse later
            </p>
          </div>
        ) : (
          <ScrollArea className="h-[300px]">
            <div className="space-y-2 pr-3">
              {templates.map((template) => (
                <div
                  key={template.id}
                  className="flex items-start gap-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors group"
                >
                  <div className="p-2 bg-primary/10 rounded flex-shrink-0">
                    <Layers className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{template.name}</p>
                    {template.description && (
                      <p className="text-xs text-muted-foreground truncate">{template.description}</p>
                    )}
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                        {template.sections.length} sections
                      </Badge>
                      {template.themeColors && (
                        <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                          + colors
                        </Badge>
                      )}
                      <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                        <Clock className="h-2.5 w-2.5" />
                        {format(new Date(template.createdAt), 'MMM d')}
                      </span>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => onLoadTemplate(template)}>
                        <FolderOpen className="h-4 w-4 mr-2" />
                        Load Template
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleExport(template)}>
                        <Download className="h-4 w-4 mr-2" />
                        Export as JSON
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => onDeleteTemplate(template.id)}
                        className="text-destructive focus:text-destructive"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </div>
    </div>
  );
}
