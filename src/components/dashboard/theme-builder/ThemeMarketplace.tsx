import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { ThemeBuilderConfig, BusinessTheme, businessThemes } from '@/lib/themeBuilder';
import { Search, Download, Star, Filter, Upload, Loader2, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';
import { ThemePreviewThumbnail } from './ThemePreviewThumbnail';
import { ThemeReviewDialog, StarRating } from './ThemeReviewDialog';

interface MarketplaceTheme {
  id: string;
  name: string;
  description: string | null;
  preview_image_url: string | null;
  config: ThemeBuilderConfig;
  industry: string;
  author_name: string | null;
  downloads_count: number;
  is_featured: boolean;
  tags: string[] | null;
  created_at: string;
  average_rating: number | null;
  reviews_count: number | null;
}

interface ThemeMarketplaceProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onInstall: (config: ThemeBuilderConfig) => void;
  currentConfig: ThemeBuilderConfig | null;
  storeId?: string;
  storeName?: string;
}

export function ThemeMarketplace({
  open,
  onOpenChange,
  onInstall,
  currentConfig,
  storeId,
  storeName,
}: ThemeMarketplaceProps) {
  const [themes, setThemes] = useState<MarketplaceTheme[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [industryFilter, setIndustryFilter] = useState<string>('all');
  const [submitting, setSubmitting] = useState(false);
  const [showSubmitForm, setShowSubmitForm] = useState(false);
  const [submitName, setSubmitName] = useState('');
  const [submitDescription, setSubmitDescription] = useState('');
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [selectedThemeForReview, setSelectedThemeForReview] = useState<MarketplaceTheme | null>(null);

  useEffect(() => {
    if (open) {
      fetchThemes();
    }
  }, [open]);

  const fetchThemes = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('theme_marketplace')
        .select('*')
        .order('is_featured', { ascending: false })
        .order('average_rating', { ascending: false })
        .order('downloads_count', { ascending: false });

      if (error) throw error;
      setThemes((data || []).map(t => ({
        ...t,
        config: t.config as unknown as ThemeBuilderConfig,
        average_rating: t.average_rating ? Number(t.average_rating) : 0,
        reviews_count: t.reviews_count || 0,
      })));
    } catch (error) {
      console.error('Error fetching marketplace themes:', error);
      toast.error('Failed to load marketplace themes');
    } finally {
      setLoading(false);
    }
  };

  const handleInstall = async (theme: MarketplaceTheme) => {
    try {
      // Update download count
      await supabase
        .from('theme_marketplace')
        .update({ downloads_count: theme.downloads_count + 1 })
        .eq('id', theme.id);

      onInstall(theme.config);
      toast.success(`"${theme.name}" theme installed successfully!`);
      onOpenChange(false);
    } catch (error) {
      console.error('Error installing theme:', error);
      toast.error('Failed to install theme');
    }
  };

  const handleSubmitTheme = async () => {
    if (!currentConfig || !storeId || !submitName.trim()) {
      toast.error('Please provide a name for your theme');
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase.from('theme_marketplace').insert([{
        name: submitName.trim(),
        description: submitDescription.trim() || null,
        config: JSON.parse(JSON.stringify(currentConfig)),
        industry: currentConfig.themeId,
        author_store_id: storeId,
        author_name: storeName || 'Anonymous',
        tags: [currentConfig.themeId],
      }]);

      if (error) throw error;

      toast.success('Theme submitted to marketplace!');
      setShowSubmitForm(false);
      setSubmitName('');
      setSubmitDescription('');
      fetchThemes();
    } catch (error) {
      console.error('Error submitting theme:', error);
      toast.error('Failed to submit theme');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenReview = (theme: MarketplaceTheme) => {
    setSelectedThemeForReview(theme);
    setReviewDialogOpen(true);
  };

  const filteredThemes = themes.filter((theme) => {
    const matchesSearch =
      theme.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      theme.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      theme.tags?.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesIndustry = industryFilter === 'all' || theme.industry === industryFilter;
    return matchesSearch && matchesIndustry;
  });

  const industries = Object.keys(businessThemes) as BusinessTheme[];

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-5xl max-h-[85vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>Theme Marketplace</span>
              {currentConfig && storeId && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowSubmitForm(!showSubmitForm)}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Share Your Theme
                </Button>
              )}
            </DialogTitle>
          </DialogHeader>

          {showSubmitForm && (
            <Card className="p-4 mb-4 bg-muted/50">
              <h4 className="font-medium mb-3">Submit Your Theme</h4>
              <div className="space-y-3">
                <Input
                  placeholder="Theme name"
                  value={submitName}
                  onChange={(e) => setSubmitName(e.target.value)}
                />
                <Input
                  placeholder="Description (optional)"
                  value={submitDescription}
                  onChange={(e) => setSubmitDescription(e.target.value)}
                />
                <div className="flex gap-2">
                  <Button onClick={handleSubmitTheme} disabled={submitting || !submitName.trim()}>
                    {submitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    Submit
                  </Button>
                  <Button variant="ghost" onClick={() => setShowSubmitForm(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            </Card>
          )}

          <div className="flex gap-3 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search themes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={industryFilter} onValueChange={setIndustryFilter}>
              <SelectTrigger className="w-[180px]">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="All Industries" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Industries</SelectItem>
                {industries.map((industry) => (
                  <SelectItem key={industry} value={industry}>
                    {businessThemes[industry].name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : filteredThemes.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <p>No themes found</p>
                <p className="text-sm mt-1">Be the first to share your theme!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredThemes.map((theme) => (
                  <Card key={theme.id} className="overflow-hidden hover:shadow-md transition-shadow">
                    {/* Theme Preview Thumbnail */}
                    <ThemePreviewThumbnail config={theme.config} className="border-0 rounded-none" />
                    
                    <div className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold truncate">{theme.name}</h4>
                            {theme.is_featured && (
                              <Badge variant="secondary" className="gap-1 shrink-0">
                                <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                                Featured
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                            {theme.description || 'No description'}
                          </p>
                        </div>
                      </div>

                      {/* Rating */}
                      <div className="flex items-center gap-2 mb-3">
                        <StarRating 
                          rating={theme.average_rating || 0} 
                          size="sm" 
                          showCount 
                          count={theme.reviews_count || 0} 
                        />
                        {storeId && (
                          <button
                            onClick={() => handleOpenReview(theme)}
                            className="text-xs text-primary hover:underline flex items-center gap-1"
                          >
                            <MessageSquare className="h-3 w-3" />
                            Review
                          </button>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-1 mb-3">
                        <Badge variant="outline" className="text-xs">
                          {businessThemes[theme.industry as BusinessTheme]?.name || theme.industry}
                        </Badge>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Download className="h-3 w-3" />
                            {theme.downloads_count}
                          </span>
                        </div>
                        <Button size="sm" onClick={() => handleInstall(theme)}>
                          <Download className="h-4 w-4 mr-1" />
                          Install
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Review Dialog */}
      {selectedThemeForReview && storeId && (
        <ThemeReviewDialog
          open={reviewDialogOpen}
          onOpenChange={setReviewDialogOpen}
          themeId={selectedThemeForReview.id}
          themeName={selectedThemeForReview.name}
          storeId={storeId}
          onReviewSubmitted={fetchThemes}
        />
      )}
    </>
  );
}
