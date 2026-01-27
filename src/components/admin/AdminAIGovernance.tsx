import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { format, formatDistanceToNow } from 'date-fns';
import { 
  Brain, 
  FileText, 
  Activity, 
  Settings2, 
  Plus, 
  Edit2, 
  Trash2, 
  CheckCircle2, 
  XCircle, 
  Loader2,
  Search,
  RefreshCw,
  Zap,
  Clock,
  DollarSign,
  AlertTriangle
} from 'lucide-react';

interface PromptTemplate {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  prompt_template: string;
  model: string | null;
  max_tokens: number | null;
  temperature: number | null;
  variables: string[] | null;
  is_active: boolean | null;
  version: number;
  created_at: string | null;
}

interface AIExecutionLog {
  id: string;
  store_id: string | null;
  function_name: string;
  model: string;
  input_tokens: number | null;
  output_tokens: number | null;
  total_tokens: number | null;
  execution_time_ms: number | null;
  response_valid: boolean | null;
  validation_errors: string[] | null;
  cost_estimate: number | null;
  created_at: string | null;
}

interface AIContext {
  id: string;
  store_id: string;
  brand_name: string | null;
  brand_tone: string | null;
  industry: string | null;
  target_audience: string | null;
  keywords: string[] | null;
  forbidden_words: string[] | null;
  language: string | null;
  custom_instructions: string | null;
}

interface FeatureFlag {
  id: string;
  name: string;
  description: string | null;
  is_enabled: boolean | null;
  min_plan: string | null;
}

export function AdminAIGovernance() {
  const [templates, setTemplates] = useState<PromptTemplate[]>([]);
  const [executionLogs, setExecutionLogs] = useState<AIExecutionLog[]>([]);
  const [contexts, setContexts] = useState<AIContext[]>([]);
  const [featureFlags, setFeatureFlags] = useState<FeatureFlag[]>([]);
  const [loading, setLoading] = useState(true);
  const [logsLoading, setLogsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<PromptTemplate | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [stats, setStats] = useState({ 
    totalRequests: 0, 
    avgExecutionTime: 0, 
    validationRate: 0, 
    totalCost: 0 
  });

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    await Promise.all([
      fetchTemplates(),
      fetchExecutionLogs(),
      fetchContexts(),
      fetchFeatureFlags(),
    ]);
    setLoading(false);
  };

  const fetchTemplates = async () => {
    const { data, error } = await supabase
      .from('ai_prompt_templates')
      .select('*')
      .order('name');
    
    if (error) {
      toast.error('Failed to load templates');
      console.error(error);
    } else {
      setTemplates(data || []);
    }
  };

  const fetchExecutionLogs = async () => {
    setLogsLoading(true);
    const { data, error } = await supabase
      .from('ai_execution_log')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100);
    
    if (error) {
      console.error(error);
    } else {
      setExecutionLogs(data || []);
      
      // Calculate stats
      if (data && data.length > 0) {
        const validLogs = data.filter(log => log.response_valid !== null);
        const validCount = validLogs.filter(log => log.response_valid).length;
        const avgTime = data.reduce((sum, log) => sum + (log.execution_time_ms || 0), 0) / data.length;
        const totalCost = data.reduce((sum, log) => sum + (log.cost_estimate || 0), 0);
        
        setStats({
          totalRequests: data.length,
          avgExecutionTime: Math.round(avgTime),
          validationRate: validLogs.length > 0 ? Math.round((validCount / validLogs.length) * 100) : 100,
          totalCost: totalCost,
        });
      }
    }
    setLogsLoading(false);
  };

  const fetchContexts = async () => {
    const { data, error } = await supabase
      .from('ai_contexts')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error(error);
    } else {
      setContexts(data || []);
    }
  };

  const fetchFeatureFlags = async () => {
    const { data, error } = await supabase
      .from('feature_flags')
      .select('*')
      .order('name');
    
    if (error) {
      console.error(error);
    } else {
      setFeatureFlags(data || []);
    }
  };

  const toggleTemplateActive = async (template: PromptTemplate) => {
    const { error } = await supabase
      .from('ai_prompt_templates')
      .update({ is_active: !template.is_active })
      .eq('id', template.id);
    
    if (error) {
      toast.error('Failed to update template');
    } else {
      toast.success(`Template ${!template.is_active ? 'activated' : 'deactivated'}`);
      fetchTemplates();
    }
  };

  const toggleFeatureFlag = async (flag: FeatureFlag) => {
    const { error } = await supabase
      .from('feature_flags')
      .update({ is_enabled: !flag.is_enabled })
      .eq('id', flag.id);
    
    if (error) {
      toast.error('Failed to update feature flag');
    } else {
      toast.success(`Feature ${!flag.is_enabled ? 'enabled' : 'disabled'}`);
      fetchFeatureFlags();
    }
  };

  const saveTemplate = async (template: Partial<PromptTemplate>) => {
    if (template.id) {
      const { error } = await supabase
        .from('ai_prompt_templates')
        .update({
          name: template.name,
          description: template.description,
          prompt_template: template.prompt_template,
          model: template.model,
          max_tokens: template.max_tokens,
          temperature: template.temperature,
        })
        .eq('id', template.id);
      
      if (error) {
        toast.error('Failed to update template');
      } else {
        toast.success('Template updated');
        setIsEditDialogOpen(false);
        fetchTemplates();
      }
    }
  };

  const filteredLogs = executionLogs.filter(log => 
    log.function_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    log.model.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Zap className="h-4 w-4" />
              Total AI Requests
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalRequests.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Last 100 requests</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Avg. Execution Time
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.avgExecutionTime}ms</div>
            <p className="text-xs text-muted-foreground">Response latency</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              Validation Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.validationRate}%</div>
            <p className="text-xs text-muted-foreground">Output quality</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Est. Total Cost
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.totalCost.toFixed(4)}</div>
            <p className="text-xs text-muted-foreground">Token usage</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Tabs */}
      <Tabs defaultValue="templates" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="templates" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Prompt Templates
          </TabsTrigger>
          <TabsTrigger value="logs" className="flex items-center gap-2">
            <Activity className="h-4 w-4" />
            Execution Logs
          </TabsTrigger>
          <TabsTrigger value="contexts" className="flex items-center gap-2">
            <Brain className="h-4 w-4" />
            Store Contexts
          </TabsTrigger>
          <TabsTrigger value="flags" className="flex items-center gap-2">
            <Settings2 className="h-4 w-4" />
            Feature Flags
          </TabsTrigger>
        </TabsList>

        {/* Prompt Templates Tab */}
        <TabsContent value="templates" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Prompt Templates</CardTitle>
                  <CardDescription>
                    Manage versioned prompts for all AI operations
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Slug</TableHead>
                    <TableHead>Model</TableHead>
                    <TableHead>Max Tokens</TableHead>
                    <TableHead>Version</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-[100px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {templates.map((template) => (
                    <TableRow key={template.id}>
                      <TableCell className="font-medium">{template.name}</TableCell>
                      <TableCell>
                        <code className="text-xs bg-muted px-2 py-1 rounded">
                          {template.slug}
                        </code>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{template.model}</Badge>
                      </TableCell>
                      <TableCell>{template.max_tokens}</TableCell>
                      <TableCell>v{template.version}</TableCell>
                      <TableCell>
                        <Switch
                          checked={template.is_active ?? false}
                          onCheckedChange={() => toggleTemplateActive(template)}
                        />
                      </TableCell>
                      <TableCell>
                        <Dialog open={isEditDialogOpen && selectedTemplate?.id === template.id} onOpenChange={(open) => {
                          setIsEditDialogOpen(open);
                          if (open) setSelectedTemplate(template);
                        }}>
                          <DialogTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <Edit2 className="h-4 w-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl">
                            <DialogHeader>
                              <DialogTitle>Edit Template: {template.name}</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <Label>Name</Label>
                                  <Input 
                                    defaultValue={template.name}
                                    onChange={(e) => setSelectedTemplate(prev => prev ? {...prev, name: e.target.value} : null)}
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label>Model</Label>
                                  <Select 
                                    defaultValue={template.model || 'google/gemini-2.5-flash'}
                                    onValueChange={(value) => setSelectedTemplate(prev => prev ? {...prev, model: value} : null)}
                                  >
                                    <SelectTrigger>
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="google/gemini-2.5-flash">Gemini 2.5 Flash</SelectItem>
                                      <SelectItem value="google/gemini-3-flash-preview">Gemini 3 Flash</SelectItem>
                                      <SelectItem value="anthropic/claude-3-haiku">Claude 3 Haiku</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                              </div>
                              <div className="space-y-2">
                                <Label>Description</Label>
                                <Input 
                                  defaultValue={template.description || ''}
                                  onChange={(e) => setSelectedTemplate(prev => prev ? {...prev, description: e.target.value} : null)}
                                />
                              </div>
                              <div className="space-y-2">
                                <Label>Prompt Template</Label>
                                <Textarea 
                                  className="min-h-[200px] font-mono text-sm"
                                  defaultValue={template.prompt_template}
                                  onChange={(e) => setSelectedTemplate(prev => prev ? {...prev, prompt_template: e.target.value} : null)}
                                />
                                <p className="text-xs text-muted-foreground">
                                  Use {'{variable}'} syntax for dynamic values. Available: {'{brand_context}'}, {'{language}'}, {'{keywords}'}
                                </p>
                              </div>
                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <Label>Max Tokens</Label>
                                  <Input 
                                    type="number"
                                    defaultValue={template.max_tokens || 500}
                                    onChange={(e) => setSelectedTemplate(prev => prev ? {...prev, max_tokens: parseInt(e.target.value)} : null)}
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label>Temperature</Label>
                                  <Input 
                                    type="number"
                                    step="0.1"
                                    min="0"
                                    max="2"
                                    defaultValue={template.temperature || 0.7}
                                    onChange={(e) => setSelectedTemplate(prev => prev ? {...prev, temperature: parseFloat(e.target.value)} : null)}
                                  />
                                </div>
                              </div>
                              <div className="flex justify-end gap-2">
                                <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                                  Cancel
                                </Button>
                                <Button onClick={() => selectedTemplate && saveTemplate(selectedTemplate)}>
                                  Save Changes
                                </Button>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Execution Logs Tab */}
        <TabsContent value="logs" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>AI Execution Logs</CardTitle>
                  <CardDescription>
                    Track all AI requests, usage, and validation results
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                      placeholder="Search logs..." 
                      className="pl-9 w-64"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  <Button variant="outline" size="icon" onClick={fetchExecutionLogs}>
                    <RefreshCw className={`h-4 w-4 ${logsLoading ? 'animate-spin' : ''}`} />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Time</TableHead>
                      <TableHead>Function</TableHead>
                      <TableHead>Model</TableHead>
                      <TableHead>Tokens</TableHead>
                      <TableHead>Duration</TableHead>
                      <TableHead>Cost</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredLogs.map((log) => (
                      <TableRow key={log.id}>
                        <TableCell className="whitespace-nowrap">
                          <span className="text-muted-foreground text-xs">
                            {log.created_at ? formatDistanceToNow(new Date(log.created_at), { addSuffix: true }) : '-'}
                          </span>
                        </TableCell>
                        <TableCell>
                          <code className="text-xs bg-muted px-2 py-1 rounded">
                            {log.function_name}
                          </code>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="text-xs">
                            {log.model.split('/').pop()}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm">
                          {log.total_tokens?.toLocaleString() || '-'}
                        </TableCell>
                        <TableCell className="text-sm">
                          {log.execution_time_ms ? `${log.execution_time_ms}ms` : '-'}
                        </TableCell>
                        <TableCell className="text-sm">
                          {log.cost_estimate ? `$${log.cost_estimate.toFixed(5)}` : '-'}
                        </TableCell>
                        <TableCell>
                          {log.response_valid === true ? (
                            <CheckCircle2 className="h-4 w-4 text-primary" />
                          ) : log.response_valid === false ? (
                            <div className="flex items-center gap-1">
                              <XCircle className="h-4 w-4 text-destructive" />
                              {log.validation_errors && log.validation_errors.length > 0 && (
                                <span className="text-xs text-destructive">
                                  {log.validation_errors[0]}
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Store Contexts Tab */}
        <TabsContent value="contexts" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Store AI Contexts</CardTitle>
              <CardDescription>
                Per-store AI configuration for brand voice and content guidelines
              </CardDescription>
            </CardHeader>
            <CardContent>
              {contexts.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Brain className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No store contexts configured yet</p>
                  <p className="text-sm">Stores can configure their AI context in their dashboard</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Store ID</TableHead>
                      <TableHead>Brand Name</TableHead>
                      <TableHead>Industry</TableHead>
                      <TableHead>Tone</TableHead>
                      <TableHead>Language</TableHead>
                      <TableHead>Keywords</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {contexts.map((ctx) => (
                      <TableRow key={ctx.id}>
                        <TableCell className="font-mono text-xs">
                          {ctx.store_id.slice(0, 8)}...
                        </TableCell>
                        <TableCell>{ctx.brand_name || '-'}</TableCell>
                        <TableCell>{ctx.industry || '-'}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{ctx.brand_tone || 'professional'}</Badge>
                        </TableCell>
                        <TableCell>{ctx.language || 'en'}</TableCell>
                        <TableCell>
                          {ctx.keywords?.slice(0, 3).map((kw, i) => (
                            <Badge key={i} variant="secondary" className="mr-1 text-xs">
                              {kw}
                            </Badge>
                          ))}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Feature Flags Tab */}
        <TabsContent value="flags" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Feature Flags</CardTitle>
              <CardDescription>
                Control AI features availability by subscription plan
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Feature</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Min. Plan</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Enabled</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {featureFlags.map((flag) => (
                    <TableRow key={flag.id}>
                      <TableCell className="font-medium">{flag.name}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {flag.description || '-'}
                      </TableCell>
                      <TableCell>
                        {flag.min_plan ? (
                          <Badge variant="outline" className="capitalize">
                            {flag.min_plan}
                          </Badge>
                        ) : (
                          <Badge variant="secondary">All Plans</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {flag.is_enabled ? (
                          <Badge className="bg-primary/10 text-primary">Active</Badge>
                        ) : (
                          <Badge variant="destructive">Disabled</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <Switch
                          checked={flag.is_enabled ?? false}
                          onCheckedChange={() => toggleFeatureFlag(flag)}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
