// Page Version Management Hook
import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { V2SectionConfig } from '@/components/storefront/v2/registry';

export interface PageVersion {
  id: string;
  version_number: number;
  name: string | null;
  notes: string | null;
  config: V2SectionConfig[];
  created_at: string;
  published_at: string | null;
  published_by: string | null;
}

interface UsePageVersionsOptions {
  storeId: string;
  pageType: 'home' | 'collection' | 'product' | 'cart' | 'checkout' | 'account';
}

interface UsePageVersionsReturn {
  versions: PageVersion[];
  isLoading: boolean;
  currentVersion: number;
  publishedVersion: PageVersion | null;
  fetchVersions: () => Promise<void>;
  createVersion: (config: V2SectionConfig[], name?: string, notes?: string) => Promise<PageVersion | null>;
  publishVersion: (versionId: string) => Promise<boolean>;
  restoreVersion: (version: PageVersion) => V2SectionConfig[];
  deleteVersion: (versionId: string) => Promise<boolean>;
}

export function usePageVersions({ 
  storeId, 
  pageType 
}: UsePageVersionsOptions): UsePageVersionsReturn {
  const [versions, setVersions] = useState<PageVersion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentVersion, setCurrentVersion] = useState(0);
  const [publishedVersion, setPublishedVersion] = useState<PageVersion | null>(null);

  const fetchVersions = useCallback(async () => {
    if (!storeId) return;

    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('theme_versions')
        .select('*')
        .eq('store_id', storeId)
        .order('version_number', { ascending: false });

      if (error) throw error;

      // Filter and transform versions for this page type
      const pageVersions: PageVersion[] = (data || [])
        .filter(v => {
          const config = v.config as Record<string, unknown>;
          return config?.pageType === pageType;
        })
        .map(v => ({
          id: v.id,
          version_number: v.version_number,
          name: v.name,
          notes: v.notes,
          config: ((v.config as Record<string, unknown>)?.sections as V2SectionConfig[]) || [],
          created_at: v.created_at || '',
          published_at: v.published_at,
          published_by: v.published_by,
        }));

      setVersions(pageVersions);
      
      // Find current and published versions
      const published = pageVersions.find(v => v.published_at);
      setPublishedVersion(published || null);
      setCurrentVersion(pageVersions[0]?.version_number || 0);

    } catch (err) {
      console.error('Error fetching versions:', err);
      toast.error('Failed to load versions');
    } finally {
      setIsLoading(false);
    }
  }, [storeId, pageType]);

  const createVersion = useCallback(async (
    config: V2SectionConfig[], 
    name?: string, 
    notes?: string
  ): Promise<PageVersion | null> => {
    if (!storeId) return null;

    try {
      const newVersionNumber = currentVersion + 1;
      
      const { data, error } = await supabase
        .from('theme_versions')
        .insert([{
          store_id: storeId,
          version_number: newVersionNumber,
          name: name || `Version ${newVersionNumber}`,
          notes,
          config: JSON.parse(JSON.stringify({
            pageType,
            sections: config,
          })),
        }])
        .select()
        .single();

      if (error) throw error;

      const newVersion: PageVersion = {
        id: data.id,
        version_number: data.version_number,
        name: data.name,
        notes: data.notes,
        config: config,
        created_at: data.created_at || '',
        published_at: null,
        published_by: null,
      };

      setVersions(prev => [newVersion, ...prev]);
      setCurrentVersion(newVersionNumber);
      toast.success(`Version ${newVersionNumber} saved`);

      return newVersion;

    } catch (err) {
      console.error('Error creating version:', err);
      toast.error('Failed to save version');
      return null;
    }
  }, [storeId, pageType, currentVersion]);

  const publishVersion = useCallback(async (versionId: string): Promise<boolean> => {
    if (!storeId) return false;

    try {
      // First, unpublish all other versions for this store
      await supabase
        .from('theme_versions')
        .update({ published_at: null, published_by: null })
        .eq('store_id', storeId);

      // Get current user
      const { data: { user } } = await supabase.auth.getUser();

      // Publish the selected version
      const { error } = await supabase
        .from('theme_versions')
        .update({ 
          published_at: new Date().toISOString(),
          published_by: user?.id || null,
        })
        .eq('id', versionId);

      if (error) throw error;

      // Update local state
      setVersions(prev => prev.map(v => ({
        ...v,
        published_at: v.id === versionId ? new Date().toISOString() : null,
        published_by: v.id === versionId ? user?.id || null : null,
      })));

      const published = versions.find(v => v.id === versionId);
      setPublishedVersion(published || null);

      toast.success('Version published successfully');
      return true;

    } catch (err) {
      console.error('Error publishing version:', err);
      toast.error('Failed to publish version');
      return false;
    }
  }, [storeId, versions]);

  const restoreVersion = useCallback((version: PageVersion): V2SectionConfig[] => {
    toast.success(`Restored to ${version.name || `Version ${version.version_number}`}`);
    return version.config;
  }, []);

  const deleteVersion = useCallback(async (versionId: string): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from('theme_versions')
        .delete()
        .eq('id', versionId);

      if (error) throw error;

      setVersions(prev => prev.filter(v => v.id !== versionId));
      toast.success('Version deleted');
      return true;

    } catch (err) {
      console.error('Error deleting version:', err);
      toast.error('Failed to delete version');
      return false;
    }
  }, []);

  return {
    versions,
    isLoading,
    currentVersion,
    publishedVersion,
    fetchVersions,
    createVersion,
    publishVersion,
    restoreVersion,
    deleteVersion,
  };
}
