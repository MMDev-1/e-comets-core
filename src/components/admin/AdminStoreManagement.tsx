import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { 
  Store, 
  Search, 
  Eye, 
  Ban, 
  CheckCircle, 
  Loader2, 
  ExternalLink,
  Trash2,
  AlertTriangle,
  Globe,
  Shield,
  ShieldCheck,
  ShieldX,
  Clock,
  Link2
} from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { format } from 'date-fns';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface DomainInfo {
  domain: string;
  status: string;
  ssl_provisioned: boolean | null;
  primary_domain: boolean | null;
}

interface StoreData {
  id: string;
  name: string;
  slug: string;
  subdomain: string | null;
  custom_domain: string | null;
  domain_verified: boolean | null;
  is_active: boolean;
  subscription_status: string;
  subscription_plan: string;
  theme: string;
  created_at: string;
  trial_ends_at: string | null;
  owner_email?: string;
  owner_name?: string;
  owner_phone?: string;
  products_count?: number;
  orders_count?: number;
  domain_info?: DomainInfo | null;
}

export function AdminStoreManagement() {
  const { toast } = useToast();
  const [stores, setStores] = useState<StoreData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [storeToDelete, setStoreToDelete] = useState<StoreData | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchStores();
  }, []);

  async function fetchStores() {
    setLoading(true);
    
    const { data: storesData } = await (supabase as any)
      .from('stores')
      .select('id, name, slug, subdomain, custom_domain, domain_verified, is_active, subscription_status, subscription_plan, theme, created_at, trial_ends_at, owner_id')
      .order('created_at', { ascending: false });

    if (storesData) {
      const enrichedStores = await Promise.all(
        storesData.map(async (store: any) => {
          // Get owner info
          const { data: profile } = await (supabase as any)
            .from('profiles')
            .select('email, full_name, phone')
            .eq('user_id', store.owner_id)
            .maybeSingle();

          // Get product count
          const { count: productsCount } = await (supabase as any)
            .from('products')
            .select('*', { count: 'exact', head: true })
            .eq('store_id', store.id);

          // Get orders count
          const { count: ordersCount } = await (supabase as any)
            .from('orders')
            .select('*', { count: 'exact', head: true })
            .eq('store_id', store.id);

          // Get domain info from store_domains table
          const { data: domainData } = await (supabase as any)
            .from('store_domains')
            .select('domain, status, ssl_provisioned, primary_domain')
            .eq('store_id', store.id)
            .maybeSingle();

          return {
            ...store,
            owner_email: profile?.email || undefined,
            owner_name: profile?.full_name || undefined,
            owner_phone: profile?.phone || undefined,
            products_count: productsCount || 0,
            orders_count: ordersCount || 0,
            domain_info: domainData || null,
          };
        })
      );
      setStores(enrichedStores);
    }

    setLoading(false);
  }

  async function toggleStoreStatus(storeId: string, currentStatus: boolean) {
    const { error } = await (supabase as any)
      .from('stores')
      .update({ is_active: !currentStatus })
      .eq('id', storeId);

    if (error) {
      toast({ title: 'Error', description: 'Failed to update store status', variant: 'destructive' });
    } else {
      toast({ title: currentStatus ? 'Store suspended' : 'Store activated' });
      fetchStores();
    }
  }

  async function deleteStore() {
    if (!storeToDelete) return;
    
    setDeleting(true);
    const storeId = storeToDelete.id;

    try {
      // Delete all related data first (order matters due to foreign keys)
      const toIds = (rows: Array<{ id: string }> | null | undefined) => (rows ?? []).map((r) => r.id);

      // Orders (+ dependent tables)
      const { data: orderRows, error: orderIdsError } = await (supabase as any)
        .from('orders')
        .select('id')
        .eq('store_id', storeId);
      if (orderIdsError) throw orderIdsError;
      const orderIds = toIds(orderRows);

      if (orderIds.length > 0) {
        const { error: orderItemsDeleteError } = await (supabase as any)
          .from('order_items')
          .delete()
          .in('order_id', orderIds);
        if (orderItemsDeleteError) throw orderItemsDeleteError;

        const { error: orderStatusDeleteError } = await (supabase as any)
          .from('order_status_history')
          .delete()
          .in('order_id', orderIds);
        if (orderStatusDeleteError) throw orderStatusDeleteError;

        const { error: shippingLabelsDeleteError } = await (supabase as any)
          .from('shipping_labels')
          .delete()
          .in('order_id', orderIds);
        if (shippingLabelsDeleteError) throw shippingLabelsDeleteError;
      }

      const { error: ordersDeleteError } = await (supabase as any).from('orders').delete().eq('store_id', storeId);
      if (ordersDeleteError) throw ordersDeleteError;

      // Products (+ dependent tables)
      const { data: productRows, error: productIdsError } = await (supabase as any)
        .from('products')
        .select('id')
        .eq('store_id', storeId);
      if (productIdsError) throw productIdsError;
      const productIds = toIds(productRows);

      if (productIds.length > 0) {
        const { error: productCategoriesDeleteError } = await (supabase as any)
          .from('product_categories')
          .delete()
          .in('product_id', productIds);
        if (productCategoriesDeleteError) throw productCategoriesDeleteError;

        const { error: productLabelAssignmentsDeleteError } = await (supabase as any)
          .from('product_label_assignments')
          .delete()
          .in('product_id', productIds);
        if (productLabelAssignmentsDeleteError) throw productLabelAssignmentsDeleteError;

        const { error: productVariantsDeleteError } = await (supabase as any)
          .from('product_variants')
          .delete()
          .in('product_id', productIds);
        if (productVariantsDeleteError) throw productVariantsDeleteError;

        // related_products may reference a product in either column depending on schema
        const { error: relatedProductsByProductDeleteError } = await (supabase as any)
          .from('related_products')
          .delete()
          .in('product_id', productIds);
        if (relatedProductsByProductDeleteError) throw relatedProductsByProductDeleteError;

        const { error: relatedProductsByRelatedDeleteError } = await (supabase as any)
          .from('related_products')
          .delete()
          .in('related_product_id', productIds);
        if (relatedProductsByRelatedDeleteError) throw relatedProductsByRelatedDeleteError;
      }
      const { error: inventoryMovementsDeleteError } = await (supabase as any)
        .from('inventory_movements')
        .delete()
        .eq('store_id', storeId);
      if (inventoryMovementsDeleteError) throw inventoryMovementsDeleteError;

      const { error: productsDeleteError } = await (supabase as any).from('products').delete().eq('store_id', storeId);
      if (productsDeleteError) throw productsDeleteError;

      // Customers (+ dependent tables)
      const { data: customerRows, error: customerIdsError } = await (supabase as any)
        .from('customers')
        .select('id')
        .eq('store_id', storeId);
      if (customerIdsError) throw customerIdsError;
      const customerIds = toIds(customerRows);

      if (customerIds.length > 0) {
        const { error: customerAddressesDeleteError } = await (supabase as any)
          .from('customer_addresses')
          .delete()
          .in('customer_id', customerIds);
        if (customerAddressesDeleteError) throw customerAddressesDeleteError;

        const { error: customerSegmentAssignmentsDeleteError } = await (supabase as any)
          .from('customer_segment_assignments')
          .delete()
          .in('customer_id', customerIds);
        if (customerSegmentAssignmentsDeleteError) throw customerSegmentAssignmentsDeleteError;
      }

      const { error: customerActivitiesDeleteError } = await (supabase as any)
        .from('customer_activities')
        .delete()
        .eq('store_id', storeId);
      if (customerActivitiesDeleteError) throw customerActivitiesDeleteError;

      const { error: customerSegmentsDeleteError } = await (supabase as any)
        .from('customer_segments')
        .delete()
        .eq('store_id', storeId);
      if (customerSegmentsDeleteError) throw customerSegmentsDeleteError;

      const { error: customersDeleteError } = await (supabase as any).from('customers').delete().eq('store_id', storeId);
      if (customersDeleteError) throw customersDeleteError;
      
      // Store settings and config
      const { error: categoriesDeleteError } = await (supabase as any).from('categories').delete().eq('store_id', storeId);
      if (categoriesDeleteError) throw categoriesDeleteError;

      const { error: shippingMethodsDeleteError } = await (supabase as any)
        .from('shipping_methods')
        .delete()
        .eq('store_id', storeId);
      if (shippingMethodsDeleteError) throw shippingMethodsDeleteError;

      const { error: paymentMethodsDeleteError } = await (supabase as any)
        .from('payment_methods')
        .delete()
        .eq('store_id', storeId);
      if (paymentMethodsDeleteError) throw paymentMethodsDeleteError;

      const { error: discountCodesDeleteError } = await (supabase as any)
        .from('discount_codes')
        .delete()
        .eq('store_id', storeId);
      if (discountCodesDeleteError) throw discountCodesDeleteError;

      const { error: catalogPriceRulesDeleteError } = await (supabase as any)
        .from('catalog_price_rules')
        .delete()
        .eq('store_id', storeId);
      if (catalogPriceRulesDeleteError) throw catalogPriceRulesDeleteError;

      const { error: productLabelsDeleteError } = await (supabase as any)
        .from('product_labels')
        .delete()
        .eq('store_id', storeId);
      if (productLabelsDeleteError) throw productLabelsDeleteError;

      const { error: promoBannersDeleteError } = await (supabase as any)
        .from('promo_banners')
        .delete()
        .eq('store_id', storeId);
      if (promoBannersDeleteError) throw promoBannersDeleteError;

      const { error: cmsPagesDeleteError } = await (supabase as any).from('cms_pages').delete().eq('store_id', storeId);
      if (cmsPagesDeleteError) throw cmsPagesDeleteError;

      const { error: newsletterSubscribersDeleteError } = await (supabase as any)
        .from('newsletter_subscribers')
        .delete()
        .eq('store_id', storeId);
      if (newsletterSubscribersDeleteError) throw newsletterSubscribersDeleteError;

      const { error: storeDomainsDeleteError } = await (supabase as any).from('store_domains').delete().eq('store_id', storeId);
      if (storeDomainsDeleteError) throw storeDomainsDeleteError;

      const { error: aiUsageDeleteError } = await (supabase as any).from('ai_usage').delete().eq('store_id', storeId);
      if (aiUsageDeleteError) throw aiUsageDeleteError;

      const { error: importHistoryDeleteError } = await (supabase as any).from('import_history').delete().eq('store_id', storeId);
      if (importHistoryDeleteError) throw importHistoryDeleteError;

      const { error: adminNotificationsDeleteError } = await (supabase as any)
        .from('admin_notifications')
        .delete()
        .eq('store_id', storeId);
      if (adminNotificationsDeleteError) throw adminNotificationsDeleteError;
      
      // Finally delete the store
      const { error } = await (supabase as any)
        .from('stores')
        .delete()
        .eq('id', storeId);

      if (error) {
        console.error('Delete store error:', error);
        toast({ title: 'Error', description: `Failed to delete store: ${error.message}`, variant: 'destructive' });
      } else {
        toast({ title: 'Store deleted successfully' });
        fetchStores();
      }
    } catch (err: any) {
      console.error('Delete store exception:', err);
      toast({
        title: 'Error',
        description: `Failed to delete store${err?.message ? `: ${err.message}` : ''}`,
        variant: 'destructive',
      });
    }

    setDeleting(false);
    setDeleteDialogOpen(false);
    setStoreToDelete(null);
  }

  const filteredStores = stores.filter(store =>
    store.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    store.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
    store.owner_email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-500 hover:bg-green-600">Active</Badge>;
      case 'trial':
        return <Badge className="bg-blue-500 hover:bg-blue-600">Trial</Badge>;
      case 'past_due':
        return <Badge className="bg-orange-500 hover:bg-orange-600">Past Due</Badge>;
      case 'canceled':
        return <Badge variant="destructive">Canceled</Badge>;
      case 'paused':
        return <Badge variant="secondary">Paused</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getPlanBadge = (plan: string) => {
    switch (plan) {
      case 'enterprise':
        return <Badge className="bg-purple-500 hover:bg-purple-600">Enterprise</Badge>;
      case 'business':
        return <Badge className="bg-amber-500 hover:bg-amber-600">Business</Badge>;
      case 'grow':
        return <Badge className="bg-emerald-500 hover:bg-emerald-600">Grow</Badge>;
      default:
        return <Badge variant="outline">Starter</Badge>;
    }
  };

  const getDomainStatusBadge = (store: StoreData) => {
    const { custom_domain, domain_verified, domain_info } = store;
    
    if (!custom_domain && !domain_info?.domain) {
      return (
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <Globe className="h-3.5 w-3.5" />
          <span className="text-xs">Subdomain only</span>
        </div>
      );
    }

    const domainStatus = domain_info?.status || (domain_verified ? 'verified' : 'pending');
    
    switch (domainStatus) {
      case 'verified':
      case 'active':
        return (
          <Badge variant="outline" className="border-green-500 text-green-600">
            <CheckCircle className="h-3 w-3 mr-1" />
            Verified
          </Badge>
        );
      case 'pending':
        return (
          <Badge variant="outline" className="border-amber-500 text-amber-600">
            <Clock className="h-3 w-3 mr-1" />
            Pending
          </Badge>
        );
      case 'failed':
        return (
          <Badge variant="destructive">
            <AlertTriangle className="h-3 w-3 mr-1" />
            Failed
          </Badge>
        );
      default:
        return (
          <Badge variant="secondary">
            {domainStatus}
          </Badge>
        );
    }
  };

  const getSSLStatusIcon = (store: StoreData) => {
    const sslProvisioned = store.domain_info?.ssl_provisioned;
    
    if (!store.custom_domain && !store.domain_info?.domain) {
      return null;
    }

    if (sslProvisioned === true) {
      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="inline-flex">
              <ShieldCheck className="h-4 w-4 text-green-500" />
            </div>
          </TooltipTrigger>
          <TooltipContent>SSL Certificate Active</TooltipContent>
        </Tooltip>
      );
    } else if (sslProvisioned === false) {
      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="inline-flex">
              <ShieldX className="h-4 w-4 text-destructive" />
            </div>
          </TooltipTrigger>
          <TooltipContent>SSL Not Provisioned</TooltipContent>
        </Tooltip>
      );
    } else {
      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="inline-flex">
              <Shield className="h-4 w-4 text-muted-foreground" />
            </div>
          </TooltipTrigger>
          <TooltipContent>SSL Status Unknown</TooltipContent>
        </Tooltip>
      );
    }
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
      <div>
        <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Store className="h-6 w-6 text-muted-foreground" />
          Store Management
        </h2>
        <p className="text-muted-foreground">View and manage all stores on the platform</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{stores.length}</div>
            <p className="text-sm text-muted-foreground">Total Stores</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">
              {stores.filter(s => s.is_active).length}
            </div>
            <p className="text-sm text-muted-foreground">Active</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">
              {stores.filter(s => s.subscription_status === 'trial').length}
            </div>
            <p className="text-sm text-muted-foreground">On Trial</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">
              {stores.filter(s => !s.is_active).length}
            </div>
            <p className="text-sm text-muted-foreground">Suspended</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold flex items-center gap-1">
              <Globe className="h-5 w-5 text-muted-foreground" />
              {stores.filter(s => s.custom_domain || s.domain_info?.domain).length}
            </div>
            <p className="text-sm text-muted-foreground">Custom Domains</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold flex items-center gap-1">
              <ShieldCheck className="h-5 w-5 text-green-500" />
              {stores.filter(s => s.domain_info?.ssl_provisioned === true).length}
            </div>
            <p className="text-sm text-muted-foreground">SSL Active</p>
          </CardContent>
        </Card>
      </div>

      {/* Stores Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>All Stores</CardTitle>
              <CardDescription>Manage store statuses and view details</CardDescription>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search stores..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 w-64"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Store</TableHead>
                <TableHead>Owner</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Domain</TableHead>
                <TableHead>Products</TableHead>
                <TableHead>Orders</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredStores.map((store) => (
                <TableRow key={store.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{store.name}</p>
                      <p className="text-xs text-muted-foreground">/{store.slug}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-0.5">
                      <p className="text-sm font-medium">{store.owner_name || 'No name'}</p>
                      <p className="text-xs text-muted-foreground">{store.owner_email}</p>
                      {store.owner_phone && (
                        <p className="text-xs text-muted-foreground">{store.owner_phone}</p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>{getPlanBadge(store.subscription_plan)}</TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      {store.is_active ? (
                        <Badge variant="outline" className="border-green-500 text-green-600">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Active
                        </Badge>
                      ) : (
                        <Badge variant="destructive">
                          <Ban className="h-3 w-3 mr-1" />
                          Suspended
                        </Badge>
                      )}
                      <div>{getStatusBadge(store.subscription_status)}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <TooltipProvider>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          {getDomainStatusBadge(store)}
                          {getSSLStatusIcon(store)}
                        </div>
                        {(store.custom_domain || store.domain_info?.domain) && (
                          <p className="text-xs text-muted-foreground truncate max-w-32">
                            {store.custom_domain || store.domain_info?.domain}
                          </p>
                        )}
                        {store.subdomain && !store.custom_domain && !store.domain_info?.domain && (
                          <p className="text-xs text-muted-foreground">
                            {store.subdomain}.ecomets.com
                          </p>
                        )}
                      </div>
                    </TooltipProvider>
                  </TableCell>
                  <TableCell className="text-center">{store.products_count}</TableCell>
                  <TableCell className="text-center">{store.orders_count}</TableCell>
                  <TableCell>{format(new Date(store.created_at), 'MMM d, yyyy')}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => window.open(`/store/${store.slug}`, '_blank')}
                        title="View Store"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => toggleStoreStatus(store.id, store.is_active)}
                        title={store.is_active ? 'Suspend Store' : 'Activate Store'}
                      >
                        {store.is_active ? (
                          <Ban className="h-4 w-4 text-orange-500" />
                        ) : (
                          <CheckCircle className="h-4 w-4 text-green-500" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setStoreToDelete(store);
                          setDeleteDialogOpen(true);
                        }}
                        title="Delete Store"
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filteredStores.length === 0 && (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                    No stores found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Delete Store
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{storeToDelete?.name}"? This will permanently delete:
              <ul className="list-disc pl-6 mt-2 space-y-1">
                <li>All products ({storeToDelete?.products_count})</li>
                <li>All orders ({storeToDelete?.orders_count})</li>
                <li>All categories and settings</li>
              </ul>
              <p className="mt-2 font-medium text-destructive">This action cannot be undone.</p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={deleteStore}
              className="bg-destructive hover:bg-destructive/90"
              disabled={deleting}
            >
              {deleting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Delete Store
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
