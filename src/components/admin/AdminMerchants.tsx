import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { 
  Loader2, Users, Store, Search, RefreshCw, Eye, Mail, Phone, 
  Calendar, ShoppingBag, Package, DollarSign, MoreHorizontal
} from 'lucide-react';
import { format } from 'date-fns';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface MerchantData {
  user_id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  created_at: string;
  stores: {
    id: string;
    name: string;
    slug: string;
    is_active: boolean;
    subscription_plan: string;
    subscription_status: string;
    created_at: string;
  }[];
  total_products: number;
  total_orders: number;
  total_revenue: number;
}

export function AdminMerchants() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [merchants, setMerchants] = useState<MerchantData[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMerchant, setSelectedMerchant] = useState<MerchantData | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  useEffect(() => {
    fetchMerchants();
  }, []);

  async function fetchMerchants() {
    setLoading(true);

    try {
      // First get users who have the merchant role
      const { data: merchantRoles, error: rolesError } = await supabase
        .from('user_roles')
        .select('user_id')
        .eq('role', 'merchant');

      if (rolesError) {
        console.error('Error fetching merchant roles:', rolesError);
        toast({
          title: 'Error',
          description: 'Failed to fetch merchant data',
          variant: 'destructive',
        });
        setLoading(false);
        return;
      }

      const merchantUserIds = merchantRoles?.map(r => r.user_id) || [];

      if (merchantUserIds.length === 0) {
        setMerchants([]);
        setLoading(false);
        return;
      }

      // Get stores owned by merchants only
      const { data: stores, error: storesError } = await supabase
        .from('stores')
        .select('*')
        .in('owner_id', merchantUserIds);

      if (storesError) {
        console.error('Error fetching stores:', storesError);
        toast({
          title: 'Error',
          description: 'Failed to fetch merchant data',
          variant: 'destructive',
        });
        setLoading(false);
        return;
      }

      // Only include merchants (users with merchant role)
      const ownerIds = [...new Set(stores?.map(s => s.owner_id) || [])].filter(id => merchantUserIds.includes(id));

      // Try to get profiles (may be empty or partial)
      const { data: profiles } = await supabase
        .from('profiles')
        .select('*')
        .in('user_id', ownerIds);

      // Get products count per store
      const storeIds = stores.map(s => s.id);
      const { data: products } = await supabase
        .from('products')
        .select('store_id')
        .in('store_id', storeIds);

      // Get orders per store
      const { data: orders } = await supabase
        .from('orders')
        .select('store_id, total')
        .in('store_id', storeIds);

      // Build merchant data from store owners
      const merchantData: MerchantData[] = ownerIds.map(ownerId => {
        const profile = (profiles || []).find(p => p.user_id === ownerId);
        const merchantStores = stores.filter(s => s.owner_id === ownerId);
        const merchantStoreIds = merchantStores.map(s => s.id);
        const merchantProducts = (products || []).filter(p => merchantStoreIds.includes(p.store_id));
        const merchantOrders = (orders || []).filter(o => merchantStoreIds.includes(o.store_id));
        const totalRevenue = merchantOrders.reduce((sum, o) => sum + Number(o.total || 0), 0);

        // Get email from profile, or use first store settings if available
        const storeSettings = merchantStores[0]?.settings as Record<string, any> | null;
        const email = profile?.email || storeSettings?.contact_email || `User: ${ownerId.slice(0, 8)}...`;

        return {
          user_id: ownerId,
          email: email,
          full_name: profile?.full_name || storeSettings?.contact_name || null,
          phone: profile?.phone || storeSettings?.contact_phone || null,
          avatar_url: profile?.avatar_url || null,
          created_at: profile?.created_at || merchantStores[0]?.created_at || '',
          stores: merchantStores.map(s => ({
            id: s.id,
            name: s.name,
            slug: s.slug,
            is_active: s.is_active ?? true,
            subscription_plan: s.subscription_plan || 'starter',
            subscription_status: s.subscription_status || 'trial',
            created_at: s.created_at || '',
          })),
          total_products: merchantProducts.length,
          total_orders: merchantOrders.length,
          total_revenue: totalRevenue,
        };
      });

      setMerchants(merchantData);
    } catch (error) {
      console.error('Error fetching merchants:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch merchant data',
        variant: 'destructive',
      });
    }
    
    setLoading(false);
  }

  const filteredMerchants = merchants.filter(m => {
    const search = searchQuery.toLowerCase();
    return (
      m.email.toLowerCase().includes(search) ||
      m.full_name?.toLowerCase().includes(search) ||
      m.stores.some(s => s.name.toLowerCase().includes(search))
    );
  });

  const totalStores = merchants.reduce((sum, m) => sum + m.stores.length, 0);
  const activeStores = merchants.reduce((sum, m) => sum + m.stores.filter(s => s.is_active).length, 0);
  const totalRevenue = merchants.reduce((sum, m) => sum + m.total_revenue, 0);

  function viewMerchant(merchant: MerchantData) {
    setSelectedMerchant(merchant);
    setDetailOpen(true);
  }

  function getPlanBadge(plan: string) {
    const variants: Record<string, 'default' | 'secondary' | 'outline'> = {
      starter: 'outline',
      grow: 'secondary',
      business: 'default',
      enterprise: 'default',
    };
    return <Badge variant={variants[plan] || 'outline'}>{plan}</Badge>;
  }

  function getStatusBadge(status: string) {
    const colors: Record<string, string> = {
      active: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      trial: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
      suspended: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
      cancelled: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200',
    };
    return <Badge className={colors[status] || colors.trial}>{status}</Badge>;
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Users className="h-6 w-6 text-muted-foreground" />
            Registered Merchants
          </h2>
          <p className="text-muted-foreground">View and manage all registered merchants</p>
        </div>
        <Button variant="outline" onClick={fetchMerchants}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-muted">
                <Users className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <div className="text-2xl font-bold">{merchants.length}</div>
                <p className="text-sm text-muted-foreground">Total Merchants</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-muted">
                <Store className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <div className="text-2xl font-bold">{totalStores}</div>
                <p className="text-sm text-muted-foreground">Total Stores</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900">
                <Store className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{activeStores}</div>
                <p className="text-sm text-muted-foreground">Active Stores</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900">
                <DollarSign className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">${totalRevenue.toLocaleString()}</div>
                <p className="text-sm text-muted-foreground">Total Revenue</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search merchants by email, name, or store..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Merchants Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Merchants</CardTitle>
          <CardDescription>Complete list of registered merchants with their store data</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Merchant</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Stores</TableHead>
                <TableHead>Products</TableHead>
                <TableHead>Orders</TableHead>
                <TableHead>Revenue</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredMerchants.map((merchant) => (
                <TableRow key={merchant.user_id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center shrink-0">
                        {merchant.avatar_url ? (
                          <img src={merchant.avatar_url} alt="" className="w-10 h-10 rounded-full object-cover" />
                        ) : (
                          <Users className="h-5 w-5 text-muted-foreground" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="font-medium truncate">{merchant.full_name || 'No name'}</div>
                        <div className="text-xs text-muted-foreground">ID: {merchant.user_id.slice(0, 8)}...</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5 text-sm">
                        <Mail className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                        <a href={`mailto:${merchant.email}`} className="text-primary hover:underline truncate max-w-[160px]" title={merchant.email}>
                          {merchant.email}
                        </a>
                      </div>
                      {merchant.phone ? (
                        <div className="flex items-center gap-1.5 text-sm">
                          <Phone className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                          <a href={`tel:${merchant.phone}`} className="hover:underline">
                            {merchant.phone}
                          </a>
                        </div>
                      ) : (
                        <div className="text-xs text-muted-foreground/50 italic">No phone</div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {merchant.stores.length > 0 ? (
                        merchant.stores.slice(0, 2).map(store => (
                          <Badge key={store.id} variant="outline" className="text-xs">
                            {store.name}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-muted-foreground text-xs">No stores</span>
                      )}
                      {merchant.stores.length > 2 && (
                        <Badge variant="secondary" className="text-xs">
                          +{merchant.stores.length - 2}
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5 font-medium">
                      <Package className="h-4 w-4 text-muted-foreground" />
                      {merchant.total_products}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5 font-medium">
                      <ShoppingBag className="h-4 w-4 text-muted-foreground" />
                      {merchant.total_orders}
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="font-semibold text-emerald-600">${merchant.total_revenue.toLocaleString()}</span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {merchant.created_at ? format(new Date(merchant.created_at), 'MMM d, yyyy') : 'N/A'}
                    </div>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => viewMerchant(merchant)}>
                          <Eye className="h-4 w-4 mr-2" />
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => window.open(`mailto:${merchant.email}`)}>
                          <Mail className="h-4 w-4 mr-2" />
                          Send Email
                        </DropdownMenuItem>
                        {merchant.phone && (
                          <DropdownMenuItem onClick={() => window.open(`tel:${merchant.phone}`)}>
                            <Phone className="h-4 w-4 mr-2" />
                            Call
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
              {filteredMerchants.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                    No merchants found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Merchant Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Merchant Details</DialogTitle>
            <DialogDescription>Complete information about this merchant</DialogDescription>
          </DialogHeader>
          {selectedMerchant && (
            <div className="space-y-6">
              {/* Profile Info */}
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                  {selectedMerchant.avatar_url ? (
                    <img src={selectedMerchant.avatar_url} alt="" className="w-16 h-16 rounded-full object-cover" />
                  ) : (
                    <Users className="h-8 w-8 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold">{selectedMerchant.full_name || 'No name'}</h3>
                  <div className="space-y-1 mt-2">
                    <div className="flex items-center gap-2 text-sm">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      {selectedMerchant.email}
                    </div>
                    {selectedMerchant.phone && (
                      <div className="flex items-center gap-2 text-sm">
                        <Phone className="h-4 w-4 text-muted-foreground" />
                        {selectedMerchant.phone}
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      Joined {selectedMerchant.created_at ? format(new Date(selectedMerchant.created_at), 'MMMM d, yyyy') : 'N/A'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-4">
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold">{selectedMerchant.total_products}</div>
                    <p className="text-sm text-muted-foreground">Products</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold">{selectedMerchant.total_orders}</div>
                    <p className="text-sm text-muted-foreground">Orders</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold">${selectedMerchant.total_revenue.toLocaleString()}</div>
                    <p className="text-sm text-muted-foreground">Revenue</p>
                  </CardContent>
                </Card>
              </div>

              {/* Stores */}
              <div>
                <h4 className="font-medium mb-3">Stores ({selectedMerchant.stores.length})</h4>
                {selectedMerchant.stores.length > 0 ? (
                  <div className="space-y-2">
                    {selectedMerchant.stores.map(store => (
                      <div key={store.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <div className="font-medium">{store.name}</div>
                          <div className="text-sm text-muted-foreground">/{store.slug}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          {getPlanBadge(store.subscription_plan)}
                          {getStatusBadge(store.subscription_status)}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-sm">No stores created yet</p>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
