// Admin Stores Panel - Tenant Store Management
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { isLaravelAuthEnabled, laravelApiJson, formatLaravelError } from '@/lib/laravelApi';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { 
  Search, MoreHorizontal, Store, ExternalLink, Eye, Ban, CheckCircle, 
  Trash2, Settings, Loader2, Globe, ShoppingBag, Package, Users, Filter
} from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface StoreData {
  id: string;
  name: string;
  slug: string;
  is_active: boolean;
  subscription_status: string;
  subscription_plan: string;
  created_at: string;
  owner_id: string;
  owner_name?: string;
  owner_email?: string;
  owner_phone?: string;
  product_count?: number;
  order_count?: number;
  total_revenue?: number;
}

export function AdminStoresPanel() {
  const { toast } = useToast();
  const [stores, setStores] = useState<StoreData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [planFilter, setPlanFilter] = useState<string>('all');
  const [selectedStore, setSelectedStore] = useState<StoreData | null>(null);
  const [actionDialogOpen, setActionDialogOpen] = useState(false);
  const [actionType, setActionType] = useState<'suspend' | 'activate' | 'delete' | null>(null);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchStores();
  }, []);

  async function fetchStores() {
    setLoading(true);

    if (isLaravelAuthEnabled()) {
      try {
        type Row = Record<string, unknown>;
        type Paginated = { data: Row[]; meta: { current_page: number; last_page: number } };
        const all: StoreData[] = [];
        let page = 1;
        let lastPage = 1;
        do {
          const res = await laravelApiJson<Paginated>(`/api/v1/admin/stores?page=${page}&per_page=100`);
          for (const s of res.data) {
            const owner = s.owner as { id: string; name: string; email: string } | null | undefined;
            all.push({
              id: s.id as string,
              name: s.name as string,
              slug: s.slug as string,
              is_active: Boolean(s.is_active),
              subscription_status: (s.subscription_status as string) ?? 'trial',
              subscription_plan: (s.subscription_plan as string) ?? 'starter',
              created_at: s.created_at as string,
              owner_id: s.owner_id as string,
              owner_name: owner?.name,
              owner_email: owner?.email,
              product_count: 0,
              order_count: 0,
              total_revenue: 0,
            });
          }
          lastPage = res.meta.last_page;
          page++;
        } while (page <= lastPage);
        setStores(all);
      } catch (e) {
        toast({ variant: 'destructive', title: 'Error loading stores', description: formatLaravelError(e) });
      }
      setLoading(false);
      return;
    }

    const { data: storesData, error } = await supabase
      .from('stores')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      toast({ variant: 'destructive', title: 'Error loading stores' });
      setLoading(false);
      return;
    }

    const ownerIds = Array.from(new Set((storesData || []).map((store) => store.owner_id).filter(Boolean)));
    const { data: ownerProfiles } = ownerIds.length
      ? await supabase
          .from('profiles')
          .select('user_id, email, full_name, phone')
          .in('user_id', ownerIds)
      : { data: [] };

    // Enrich with counts
    const enrichedStores = await Promise.all(
      (storesData || []).map(async (store) => {
        const ownerProfile = ownerProfiles?.find((profile) => profile.user_id === store.owner_id);
        const { count: productCount } = await supabase
          .from('products')
          .select('*', { count: 'exact', head: true })
          .eq('store_id', store.id);

        const { data: orders } = await supabase
          .from('orders')
          .select('total')
          .eq('store_id', store.id);

        const orderCount = orders?.length || 0;
        const totalRevenue = orders?.reduce((sum, o) => sum + (o.total || 0), 0) || 0;

        return {
          ...store,
          owner_name: ownerProfile?.full_name || null,
          owner_email: ownerProfile?.email || null,
          owner_phone: ownerProfile?.phone || null,
          product_count: productCount || 0,
          order_count: orderCount,
          total_revenue: totalRevenue,
        };
      })
    );

    setStores(enrichedStores);
    setLoading(false);
  }

  async function handleStoreAction() {
    if (!selectedStore || !actionType) return;
    setProcessing(true);

    try {
      if (isLaravelAuthEnabled() && actionType !== 'delete') {
        await laravelApiJson(`/api/v1/admin/stores/${selectedStore.id}`, {
          method: 'PATCH',
          body: JSON.stringify({ is_active: actionType === 'activate' }),
        });
        toast({ title: actionType === 'suspend' ? 'Store suspended' : 'Store activated' });
        fetchStores();
      } else if (actionType === 'suspend') {
        await supabase.from('stores').update({ is_active: false }).eq('id', selectedStore.id);
        await supabase.from('activity_log').insert({ action: 'store_suspended', entity_type: 'store', entity_id: selectedStore.id, store_id: selectedStore.id, metadata: { store_name: selectedStore.name } });
        toast({ title: 'Store suspended' });
        fetchStores();
      } else if (actionType === 'activate') {
        await supabase.from('stores').update({ is_active: true }).eq('id', selectedStore.id);
        await supabase.from('activity_log').insert({ action: 'store_activated', entity_type: 'store', entity_id: selectedStore.id, store_id: selectedStore.id, metadata: { store_name: selectedStore.name } });
        toast({ title: 'Store activated' });
        fetchStores();
      } else if (actionType === 'delete') {
        await supabase.from('stores').delete().eq('id', selectedStore.id);
        await supabase.from('activity_log').insert({ action: 'store_deleted', entity_type: 'store', entity_id: selectedStore.id, store_id: selectedStore.id, metadata: { store_name: selectedStore.name } });
        toast({ title: 'Store deleted' });
        fetchStores();
      }
    } catch (error) {
      toast({ variant: 'destructive', title: 'Action failed', description: formatLaravelError(error) });
    } finally {
      setProcessing(false);
      setActionDialogOpen(false);
      setSelectedStore(null);
      setActionType(null);
    }
  }

  const filteredStores = stores.filter(store => {
    const matchesSearch = store.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         store.slug.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || store.subscription_status === statusFilter;
    const matchesPlan = planFilter === 'all' || store.subscription_plan === planFilter;
    return matchesSearch && matchesStatus && matchesPlan;
  });

  const getStatusBadge = (status: string, isActive: boolean) => {
    if (!isActive) {
      return <Badge variant="destructive">Suspended</Badge>;
    }
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">Active</Badge>;
      case 'trial':
        return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">Trial</Badge>;
      case 'past_due':
        return <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">Past Due</Badge>;
      case 'canceled':
        return <Badge variant="secondary">Canceled</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getPlanBadge = (plan: string) => {
    const colors: Record<string, string> = {
      starter: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200',
      grow: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
      business: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400',
      enterprise: 'bg-gradient-to-r from-amber-500 to-orange-500 text-white',
    };
    return (
      <Badge className={colors[plan] || colors.starter}>
        {plan?.charAt(0).toUpperCase() + plan?.slice(1) || 'Starter'}
      </Badge>
    );
  };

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
                <Store className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stores.length}</p>
                <p className="text-xs text-muted-foreground">Total Stores</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
                <CheckCircle className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stores.filter(s => s.is_active).length}</p>
                <p className="text-xs text-muted-foreground">Active</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center">
                <Package className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stores.reduce((sum, s) => sum + (s.product_count || 0), 0)}</p>
                <p className="text-xs text-muted-foreground">Products</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-purple-100 dark:bg-purple-900/20 flex items-center justify-center">
                <ShoppingBag className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stores.reduce((sum, s) => sum + (s.order_count || 0), 0)}</p>
                <p className="text-xs text-muted-foreground">Orders</p>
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
                placeholder="Search stores..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="flex gap-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="trial">Trial</SelectItem>
                  <SelectItem value="past_due">Past Due</SelectItem>
                  <SelectItem value="canceled">Canceled</SelectItem>
                </SelectContent>
              </Select>
              <Select value={planFilter} onValueChange={setPlanFilter}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Plan" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Plans</SelectItem>
                  <SelectItem value="starter">Starter</SelectItem>
                  <SelectItem value="grow">Grow</SelectItem>
                  <SelectItem value="business">Business</SelectItem>
                  <SelectItem value="enterprise">Enterprise</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Store</TableHead>
                <TableHead>Store Owner</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead className="text-right">Products</TableHead>
                <TableHead className="text-right">Orders</TableHead>
                <TableHead className="text-right">Revenue</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="w-10"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredStores.map((store) => (
                <TableRow key={store.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-lg bg-muted flex items-center justify-center">
                        <Store className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-medium">{store.name}</p>
                        <p className="text-xs text-muted-foreground">/{store.slug}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium">{store.owner_name || 'No owner'}</p>
                      {store.owner_email && (
                        <p className="text-xs text-muted-foreground">{store.owner_email}</p>
                      )}
                      {store.owner_phone && (
                        <p className="text-xs text-muted-foreground">{store.owner_phone}</p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    {getStatusBadge(store.subscription_status, store.is_active)}
                  </TableCell>
                  <TableCell>
                    {getPlanBadge(store.subscription_plan)}
                  </TableCell>
                  <TableCell className="text-right font-medium">{store.product_count}</TableCell>
                  <TableCell className="text-right font-medium">{store.order_count}</TableCell>
                  <TableCell className="text-right font-medium">
                    ${(store.total_revenue || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {format(new Date(store.created_at), 'MMM d, yyyy')}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => window.open(`/store/${store.slug}`, '_blank')}>
                          <ExternalLink className="h-4 w-4 mr-2" />
                          View Store
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        {store.is_active ? (
                          <DropdownMenuItem 
                            onClick={() => {
                              setSelectedStore(store);
                              setActionType('suspend');
                              setActionDialogOpen(true);
                            }}
                            className="text-amber-600"
                          >
                            <Ban className="h-4 w-4 mr-2" />
                            Suspend Store
                          </DropdownMenuItem>
                        ) : (
                          <DropdownMenuItem 
                            onClick={() => {
                              setSelectedStore(store);
                              setActionType('activate');
                              setActionDialogOpen(true);
                            }}
                            className="text-green-600"
                          >
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Activate Store
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem 
                          onClick={() => {
                            setSelectedStore(store);
                            setActionType('delete');
                            setActionDialogOpen(true);
                          }}
                          className="text-destructive"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete Store
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
              {filteredStores.length === 0 && (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-12 text-muted-foreground">
                    No stores found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Action Dialog */}
      <Dialog open={actionDialogOpen} onOpenChange={setActionDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {actionType === 'suspend' && 'Suspend Store'}
              {actionType === 'activate' && 'Activate Store'}
              {actionType === 'delete' && 'Delete Store'}
            </DialogTitle>
            <DialogDescription>
              {actionType === 'suspend' && `This will suspend "${selectedStore?.name}" and prevent customers from accessing it.`}
              {actionType === 'activate' && `This will reactivate "${selectedStore?.name}" and make it accessible again.`}
              {actionType === 'delete' && `This will permanently delete "${selectedStore?.name}" and all its data. This action cannot be undone.`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setActionDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              variant={actionType === 'delete' ? 'destructive' : actionType === 'suspend' ? 'default' : 'default'}
              onClick={handleStoreAction}
              disabled={processing}
            >
              {processing && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {actionType === 'suspend' && 'Suspend'}
              {actionType === 'activate' && 'Activate'}
              {actionType === 'delete' && 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
