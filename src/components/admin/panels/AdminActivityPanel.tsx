// Admin Activity Panel - Event Logs & Audit Trail with IP Tracking
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Activity, Search, Filter, Loader2, RefreshCw, Download,
  ShoppingCart, Store, Users, Package, LogIn, LogOut, Settings,
  Globe, Monitor, Smartphone, MapPin, Clock
} from 'lucide-react';
import { format, formatDistanceToNow, subDays } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { isLaravelAuthEnabled, laravelApiJson } from '@/lib/laravelApi';

interface ActivityLog {
  id: string;
  action: string;
  entity_type: string;
  entity_id?: string | null;
  actor_id?: string | null;
  actor_role?: string | null;
  store_id?: string | null;
  store_name?: string;
  metadata?: any;
  ip_address?: unknown;
  user_agent?: string | null;
  event_category?: string | null;
  country?: string | null;
  city?: string | null;
  browser?: string | null;
  device_type?: string | null;
  created_at: string | null;
}

const EVENT_CATEGORIES = [
  { value: 'all', label: 'All Events' },
  { value: 'auth', label: 'Authentication' },
  { value: 'store', label: 'Store Events' },
  { value: 'order', label: 'Order Events' },
  { value: 'product', label: 'Product Events' },
  { value: 'subscription', label: 'Subscription' },
  { value: 'admin', label: 'Admin Actions' },
];

const ACTION_ICONS: Record<string, React.ElementType> = {
  login: LogIn,
  logout: LogOut,
  order_created: ShoppingCart,
  store_created: Store,
  store_updated: Settings,
  product_created: Package,
  customer_created: Users,
};

export function AdminActivityPanel() {
  const { toast } = useToast();
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('7');

  useEffect(() => {
    fetchLogs();
  }, [categoryFilter, dateFilter]);

  async function fetchLogs() {
    setLoading(true);
    const startDate = subDays(new Date(), parseInt(dateFilter)).toISOString();

    if (isLaravelAuthEnabled()) {
      try {
        const qs = new URLSearchParams({ per_page: '200', from: startDate });
        if (categoryFilter !== 'all') qs.set('entity_type', categoryFilter);
        const res = await laravelApiJson<{
          data: Array<{
            id: string;
            action: string;
            entity_type: string;
            entity_id: string | null;
            actor_id: string | null;
            actor_role: string | null;
            store_id: string | null;
            store?: { name: string } | null;
            metadata: unknown;
            ip_address: unknown;
            user_agent: string | null;
            created_at: string | null;
          }>;
        }>(`/api/v1/admin/activity?${qs}`);
        setLogs(res.data.map(l => ({
          ...l,
          store_name: (l.store as { name: string } | null | undefined)?.name,
        })));
      } catch {
        toast({ variant: 'destructive', title: 'Error loading activity logs' });
      }
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from('activity_log')
      .select('*')
      .gte('created_at', startDate)
      .order('created_at', { ascending: false })
      .limit(200);

    if (error) {
      toast({ variant: 'destructive', title: 'Error loading activity logs' });
      setLoading(false);
      return;
    }

    // Enrich with store names
    const enriched = await Promise.all(
      (data || []).map(async (log) => {
        if (log.store_id) {
          const { data: store } = await supabase
            .from('stores')
            .select('name')
            .eq('id', log.store_id)
            .maybeSingle();
          return { ...log, store_name: store?.name };
        }
        return log;
      })
    );

    setLogs(enriched);
    setLoading(false);
  }

  function getActionIcon(action: string) {
    const Icon = ACTION_ICONS[action] || Activity;
    return <Icon className="h-4 w-4" />;
  }

  function getActionBadge(action: string, entityType: string) {
    const colorMap: Record<string, string> = {
      order: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
      store: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
      product: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      customer: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
      auth: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
    };
    return (
      <Badge className={colorMap[entityType] || 'bg-muted'}>
        {entityType}
      </Badge>
    );
  }

  function parseUserAgent(ua?: string) {
    if (!ua) return { browser: 'Unknown', device: 'Unknown' };
    const isMobile = /mobile/i.test(ua);
    const isTablet = /tablet|ipad/i.test(ua);
    let browser = 'Unknown';
    if (/chrome/i.test(ua)) browser = 'Chrome';
    else if (/firefox/i.test(ua)) browser = 'Firefox';
    else if (/safari/i.test(ua)) browser = 'Safari';
    else if (/edge/i.test(ua)) browser = 'Edge';
    return {
      browser,
      device: isTablet ? 'Tablet' : isMobile ? 'Mobile' : 'Desktop',
    };
  }

  const filteredLogs = logs.filter(log =>
    log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
    log.entity_type.toLowerCase().includes(searchQuery.toLowerCase()) ||
    log.store_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Stats
  const authEvents = logs.filter(l => l.entity_type === 'auth' || l.action.includes('login')).length;
  const orderEvents = logs.filter(l => l.entity_type === 'order').length;
  const storeEvents = logs.filter(l => l.entity_type === 'store').length;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Activity className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{logs.length}</p>
                <p className="text-xs text-muted-foreground">Total Events</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-red-100 dark:bg-red-900/20 flex items-center justify-center">
                <LogIn className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{authEvents}</p>
                <p className="text-xs text-muted-foreground">Auth Events</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center">
                <ShoppingCart className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{orderEvents}</p>
                <p className="text-xs text-muted-foreground">Order Events</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-purple-100 dark:bg-purple-900/20 flex items-center justify-center">
                <Store className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{storeEvents}</p>
                <p className="text-xs text-muted-foreground">Store Events</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search events..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="flex gap-2">
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  {EVENT_CATEGORIES.map(cat => (
                    <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={dateFilter} onValueChange={setDateFilter}>
                <SelectTrigger className="w-[120px]">
                  <SelectValue placeholder="Date" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">Last 24h</SelectItem>
                  <SelectItem value="7">Last 7 days</SelectItem>
                  <SelectItem value="30">Last 30 days</SelectItem>
                  <SelectItem value="90">Last 90 days</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="icon" onClick={fetchLogs}>
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Activity Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Event</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Store</TableHead>
                <TableHead>Details</TableHead>
                <TableHead>IP / Location</TableHead>
                <TableHead>Device</TableHead>
                <TableHead>Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLogs.map((log) => {
                const { browser, device } = parseUserAgent(log.user_agent);
                return (
                  <TableRow key={log.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center">
                          {getActionIcon(log.action)}
                        </div>
                        <span className="font-medium text-sm">
                          {log.action.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {getActionBadge(log.action, log.entity_type)}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {log.store_name || '-'}
                    </TableCell>
                    <TableCell>
                      {log.metadata ? (
                        <div className="text-xs text-muted-foreground max-w-[200px] truncate">
                          {JSON.stringify(log.metadata)}
                        </div>
                      ) : '-'}
                    </TableCell>
                    <TableCell>
                      <div className="text-xs">
                        {log.ip_address && (
                          <div className="flex items-center gap-1 text-muted-foreground">
                            <Globe className="h-3 w-3" />
                            {String(log.ip_address)}
                          </div>
                        )}
                        {(log.country || log.city) && (
                          <div className="flex items-center gap-1 text-muted-foreground">
                            <MapPin className="h-3 w-3" />
                            {[log.city, log.country].filter(Boolean).join(', ')}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-xs flex items-center gap-1 text-muted-foreground">
                        {device === 'Mobile' ? <Smartphone className="h-3 w-3" /> : <Monitor className="h-3 w-3" />}
                        {browser}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-xs">
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {formatDistanceToNow(new Date(log.created_at), { addSuffix: true })}
                        </div>
                        <div className="text-muted-foreground/70">
                          {format(new Date(log.created_at), 'MMM d, h:mm a')}
                        </div>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
              {filteredLogs.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                    No activity logs found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
