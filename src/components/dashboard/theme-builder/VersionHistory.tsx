import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { supabase } from '@/integrations/supabase/client';
import { ThemeBuilderConfig } from '@/lib/themeBuilder';
import { History, RotateCcw, Clock, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

interface ThemeVersion {
  id: string;
  version_number: number;
  name: string | null;
  config: ThemeBuilderConfig;
  published_at: string;
  notes: string | null;
}

interface VersionHistoryProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  storeId?: string;
  onRestore: (config: ThemeBuilderConfig, versionNumber: number) => void;
}

export function VersionHistory({
  open,
  onOpenChange,
  storeId,
  onRestore,
}: VersionHistoryProps) {
  const [versions, setVersions] = useState<ThemeVersion[]>([]);
  const [loading, setLoading] = useState(true);
  const [restoring, setRestoring] = useState<string | null>(null);

  useEffect(() => {
    if (open && storeId) {
      fetchVersions();
    }
  }, [open, storeId]);

  const fetchVersions = async () => {
    if (!storeId) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('theme_versions')
        .select('*')
        .eq('store_id', storeId)
        .order('version_number', { ascending: false });

      if (error) throw error;
      
      setVersions((data || []).map(v => ({
        ...v,
        config: v.config as unknown as ThemeBuilderConfig
      })));
    } catch (error) {
      console.error('Error fetching version history:', error);
      toast.error('Failed to load version history');
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async (version: ThemeVersion) => {
    setRestoring(version.id);
    try {
      onRestore(version.config, version.version_number);
      toast.success(`Restored to version ${version.version_number}`);
      onOpenChange(false);
    } catch (error) {
      console.error('Error restoring version:', error);
      toast.error('Failed to restore version');
    } finally {
      setRestoring(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <History className="h-5 w-5" />
            Version History
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="flex-1">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : versions.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <History className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="font-medium">No versions yet</p>
              <p className="text-sm mt-1">
                Publish your theme to create your first version
              </p>
            </div>
          ) : (
            <div className="space-y-3 p-1">
              {versions.map((version, index) => (
                <Card
                  key={version.id}
                  className={`p-4 transition-all ${index === 0 ? 'border-primary/50 bg-primary/5' : ''}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold">
                          Version {version.version_number}
                        </span>
                        {index === 0 && (
                          <Badge variant="default" className="text-xs">
                            Current
                          </Badge>
                        )}
                      </div>
                      
                      {version.name && (
                        <p className="text-sm font-medium text-foreground mb-1">
                          {version.name}
                        </p>
                      )}

                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        <span>
                          {format(new Date(version.published_at), 'MMM d, yyyy h:mm a')}
                        </span>
                      </div>

                      {version.notes && (
                        <p className="text-sm text-muted-foreground mt-2 bg-muted/50 p-2 rounded">
                          {version.notes}
                        </p>
                      )}

                      <div className="flex gap-2 mt-3 text-xs text-muted-foreground">
                        <Badge variant="outline">
                          {version.config.themeId}
                        </Badge>
                        <span>
                          {version.config.pages.homepage.sections.length} sections
                        </span>
                      </div>
                    </div>

                    {index !== 0 && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleRestore(version)}
                        disabled={restoring === version.id}
                      >
                        {restoring === version.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <>
                            <RotateCcw className="h-4 w-4 mr-1" />
                            Restore
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

// Helper to save a new version
export async function saveThemeVersion(
  storeId: string,
  config: ThemeBuilderConfig,
  name?: string,
  notes?: string
): Promise<number> {
  // Get the latest version number
  const { data: latestVersion } = await supabase
    .from('theme_versions')
    .select('version_number')
    .eq('store_id', storeId)
    .order('version_number', { ascending: false })
    .limit(1)
    .maybeSingle();

  const newVersionNumber = (latestVersion?.version_number || 0) + 1;

  const { error } = await supabase.from('theme_versions').insert([{
    store_id: storeId,
    version_number: newVersionNumber,
    name: name || `Version ${newVersionNumber}`,
    config: JSON.parse(JSON.stringify(config)),
    notes: notes || null,
  }]);

  if (error) throw error;

  return newVersionNumber;
}
