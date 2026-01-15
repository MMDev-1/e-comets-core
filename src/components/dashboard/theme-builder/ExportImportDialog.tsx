import { useState, useRef } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { 
  Download, Upload, Copy, Check, FileJson, AlertCircle 
} from 'lucide-react';
import { ThemeBuilderConfig, businessThemes } from '@/lib/themeBuilder';

interface ExportImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  config: ThemeBuilderConfig;
  onImport: (config: ThemeBuilderConfig) => void;
}

export function ExportImportDialog({ 
  open, 
  onOpenChange, 
  config,
  onImport,
}: ExportImportDialogProps) {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('export');
  const [importJson, setImportJson] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const exportJson = JSON.stringify(config, null, 2);
  const themeName = businessThemes[config.themeId]?.name || config.themeId;
  const fileName = `theme-${config.themeId}-${new Date().toISOString().split('T')[0]}.json`;
  
  const handleCopy = async () => {
    await navigator.clipboard.writeText(exportJson);
    setCopied(true);
    toast({ title: 'Copied to clipboard!' });
    setTimeout(() => setCopied(false), 2000);
  };
  
  const handleDownload = () => {
    const blob = new Blob([exportJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast({ title: 'Theme exported!', description: fileName });
  };
  
  const validateConfig = (data: any): data is ThemeBuilderConfig => {
    if (!data || typeof data !== 'object') return false;
    if (!data.themeId || !data.branding || !data.pages || !data.features) return false;
    if (!data.branding.colors || !data.branding.typography || !data.branding.layout) return false;
    return true;
  };
  
  const handleImport = () => {
    setImportError(null);
    
    try {
      const parsed = JSON.parse(importJson);
      
      if (!validateConfig(parsed)) {
        setImportError('Invalid theme configuration format. Missing required fields.');
        return;
      }
      
      onImport(parsed);
      toast({ title: 'Theme imported successfully!' });
      onOpenChange(false);
      setImportJson('');
    } catch (e) {
      setImportError('Invalid JSON format. Please check your input.');
    }
  };
  
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setImportJson(content);
      setImportError(null);
    };
    reader.onerror = () => {
      setImportError('Failed to read file');
    };
    reader.readAsText(file);
  };
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileJson className="h-5 w-5" />
            Export / Import Theme
          </DialogTitle>
          <DialogDescription>
            Save your theme configuration or import from another store.
          </DialogDescription>
        </DialogHeader>
        
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="export" className="gap-2">
              <Download className="h-4 w-4 text-muted-foreground" />
              Export
            </TabsTrigger>
            <TabsTrigger value="import" className="gap-2">
              <Upload className="h-4 w-4 text-muted-foreground" />
              Import
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="export" className="space-y-4 mt-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm">Theme Configuration</Label>
                <span className="text-xs text-muted-foreground">{themeName}</span>
              </div>
              <Textarea 
                value={exportJson}
                readOnly
                className="font-mono text-xs h-[200px] resize-none"
              />
            </div>
            
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={handleCopy}>
                {copied ? (
                  <>
                    <Check className="h-4 w-4 mr-2" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 mr-2" />
                    Copy JSON
                  </>
                )}
              </Button>
              <Button className="flex-1" onClick={handleDownload}>
                <Download className="h-4 w-4 mr-2" />
                Download File
              </Button>
            </div>
          </TabsContent>
          
          <TabsContent value="import" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label className="text-sm">Upload JSON File</Label>
              <div className="flex gap-2">
                <Input
                  ref={fileInputRef}
                  type="file"
                  accept=".json"
                  onChange={handleFileUpload}
                  className="flex-1"
                />
              </div>
            </div>
            
            <div className="relative">
              <div className="absolute inset-x-0 top-1/2 flex items-center">
                <div className="w-full border-t" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-background px-2 text-xs text-muted-foreground">or paste JSON</span>
              </div>
            </div>
            
            <div className="space-y-2">
              <Textarea 
                value={importJson}
                onChange={(e) => {
                  setImportJson(e.target.value);
                  setImportError(null);
                }}
                placeholder='{"themeId": "fashion", "branding": {...}}'
                className="font-mono text-xs h-[150px] resize-none"
              />
              
              {importError && (
                <div className="flex items-center gap-2 text-destructive text-xs">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {importError}
                </div>
              )}
            </div>
            
            <Button 
              className="w-full" 
              onClick={handleImport}
              disabled={!importJson.trim()}
            >
              <Upload className="h-4 w-4 mr-2" />
              Import Theme
            </Button>
            
            <p className="text-[10px] text-muted-foreground text-center">
              ⚠️ Importing will replace your current theme configuration
            </p>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
