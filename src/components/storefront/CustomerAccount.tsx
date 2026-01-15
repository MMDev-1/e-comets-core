import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { User } from '@supabase/supabase-js';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Plus, Pencil, Trash2, MapPin, Package, User as UserIcon, LogOut } from 'lucide-react';
import { format } from 'date-fns';

interface CustomerAccountProps {
  user: User;
  storeSlug: string;
  storeId: string;
  onSignOut: () => void;
}

interface Order {
  id: string;
  order_number: string;
  status: string;
  total: number;
  created_at: string;
}

interface Address {
  id: string;
  label: string;
  first_name: string;
  last_name: string;
  address_line1: string;
  address_line2: string | null;
  city: string;
  state: string | null;
  postal_code: string;
  country: string;
  phone: string | null;
  is_default: boolean;
}

export function CustomerAccount({ user, storeSlug, storeId, onSignOut }: CustomerAccountProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [customer, setCustomer] = useState<{ id: string; first_name: string; last_name: string; email: string } | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  
  // Address dialog state
  const [addressDialogOpen, setAddressDialogOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [saving, setSaving] = useState(false);
  
  // Address form
  const [addressForm, setAddressForm] = useState({
    label: 'Home',
    first_name: '',
    last_name: '',
    address_line1: '',
    address_line2: '',
    city: '',
    state: '',
    postal_code: '',
    country: 'US',
    phone: '',
    is_default: false,
  });

  useEffect(() => {
    fetchCustomerData();
  }, [user.id, storeId]);

  async function fetchCustomerData() {
    setLoading(true);

    // Get customer record
    const { data: customerData } = await supabase
      .from('customers')
      .select('id, first_name, last_name, email')
      .eq('store_id', storeId)
      .eq('user_id', user.id)
      .maybeSingle();

    if (customerData) {
      setCustomer(customerData);

      // Fetch orders
      const { data: ordersData } = await supabase
        .from('orders')
        .select('id, order_number, status, total, created_at')
        .eq('customer_id', customerData.id)
        .order('created_at', { ascending: false });

      setOrders(ordersData || []);

      // Fetch addresses
      const { data: addressesData } = await supabase
        .from('customer_addresses')
        .select('*')
        .eq('customer_id', customerData.id)
        .order('is_default', { ascending: false });

      setAddresses(addressesData || []);
    }

    setLoading(false);
  }

  function resetAddressForm() {
    setAddressForm({
      label: 'Home',
      first_name: customer?.first_name || '',
      last_name: customer?.last_name || '',
      address_line1: '',
      address_line2: '',
      city: '',
      state: '',
      postal_code: '',
      country: 'US',
      phone: '',
      is_default: addresses.length === 0,
    });
    setEditingAddress(null);
  }

  function openEditAddress(address: Address) {
    setEditingAddress(address);
    setAddressForm({
      label: address.label,
      first_name: address.first_name,
      last_name: address.last_name,
      address_line1: address.address_line1,
      address_line2: address.address_line2 || '',
      city: address.city,
      state: address.state || '',
      postal_code: address.postal_code,
      country: address.country,
      phone: address.phone || '',
      is_default: address.is_default,
    });
    setAddressDialogOpen(true);
  }

  async function handleSaveAddress() {
    if (!customer || !addressForm.first_name || !addressForm.address_line1 || !addressForm.city || !addressForm.postal_code) {
      toast({ variant: 'destructive', title: 'Please fill in all required fields' });
      return;
    }

    setSaving(true);

    const addressData = {
      customer_id: customer.id,
      label: addressForm.label,
      first_name: addressForm.first_name,
      last_name: addressForm.last_name,
      address_line1: addressForm.address_line1,
      address_line2: addressForm.address_line2 || null,
      city: addressForm.city,
      state: addressForm.state || null,
      postal_code: addressForm.postal_code,
      country: addressForm.country,
      phone: addressForm.phone || null,
      is_default: addressForm.is_default,
    };

    try {
      // If setting as default, unset other defaults first
      if (addressForm.is_default) {
        await supabase
          .from('customer_addresses')
          .update({ is_default: false })
          .eq('customer_id', customer.id);
      }

      if (editingAddress) {
        const { error } = await supabase
          .from('customer_addresses')
          .update(addressData)
          .eq('id', editingAddress.id);

        if (error) throw error;
        toast({ title: 'Address updated' });
      } else {
        const { error } = await supabase
          .from('customer_addresses')
          .insert(addressData);

        if (error) throw error;
        toast({ title: 'Address added' });
      }

      fetchCustomerData();
      setAddressDialogOpen(false);
      resetAddressForm();
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error saving address', description: error.message });
    }

    setSaving(false);
  }

  async function handleDeleteAddress(id: string) {
    if (!confirm('Delete this address?')) return;

    const { error } = await supabase
      .from('customer_addresses')
      .delete()
      .eq('id', id);

    if (error) {
      toast({ variant: 'destructive', title: 'Error deleting address' });
    } else {
      toast({ title: 'Address deleted' });
      fetchCustomerData();
    }
  }

  const statusColors: Record<string, string> = {
    pending: 'bg-warning/20 text-warning',
    confirmed: 'bg-info/20 text-info',
    processing: 'bg-info/20 text-info',
    shipped: 'bg-primary/20 text-primary',
    delivered: 'bg-success/20 text-success',
    canceled: 'bg-destructive/20 text-destructive',
    refunded: 'bg-muted text-muted-foreground',
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">My Account</h1>
          <p className="text-muted-foreground">{customer?.email || user.email}</p>
        </div>
        <Button variant="outline" onClick={onSignOut}>
          <LogOut className="h-4 w-4 mr-2" />
          Sign Out
        </Button>
      </div>

      <Tabs defaultValue="orders">
        <TabsList className="mb-6">
          <TabsTrigger value="orders" className="gap-2">
            <Package className="h-4 w-4" />
            Orders
          </TabsTrigger>
          <TabsTrigger value="addresses" className="gap-2">
            <MapPin className="h-4 w-4" />
            Addresses
          </TabsTrigger>
          <TabsTrigger value="profile" className="gap-2">
            <UserIcon className="h-4 w-4" />
            Profile
          </TabsTrigger>
        </TabsList>

        {/* Orders Tab */}
        <TabsContent value="orders">
          <Card>
            <CardHeader>
              <CardTitle>Order History</CardTitle>
              <CardDescription>View your past orders and their status</CardDescription>
            </CardHeader>
            <CardContent>
              {orders.length === 0 ? (
                <div className="text-center py-12">
                  <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground mb-4">No orders yet</p>
                  <Button asChild>
                    <Link to={`/store/${storeSlug}`}>Start Shopping</Link>
                  </Button>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order #</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell className="font-mono">{order.order_number}</TableCell>
                        <TableCell>{format(new Date(order.created_at), 'MMM d, yyyy')}</TableCell>
                        <TableCell>
                          <Badge className={statusColors[order.status] || ''}>
                            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-medium">${order.total.toFixed(2)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Addresses Tab */}
        <TabsContent value="addresses">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Saved Addresses</CardTitle>
                <CardDescription>Manage your shipping addresses</CardDescription>
              </div>
              <Dialog open={addressDialogOpen} onOpenChange={(open) => { setAddressDialogOpen(open); if (!open) resetAddressForm(); }}>
                <DialogTrigger asChild>
                  <Button size="sm" onClick={() => { resetAddressForm(); setAddressDialogOpen(true); }}>
                    <Plus className="h-4 w-4 mr-1" />
                    Add Address
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-lg">
                  <DialogHeader>
                    <DialogTitle>{editingAddress ? 'Edit Address' : 'Add Address'}</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4 max-h-96 overflow-y-auto">
                    <div className="space-y-2">
                      <Label>Label</Label>
                      <Input 
                        value={addressForm.label} 
                        onChange={(e) => setAddressForm({ ...addressForm, label: e.target.value })}
                        placeholder="Home, Work, etc."
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>First Name *</Label>
                        <Input 
                          value={addressForm.first_name} 
                          onChange={(e) => setAddressForm({ ...addressForm, first_name: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Last Name</Label>
                        <Input 
                          value={addressForm.last_name} 
                          onChange={(e) => setAddressForm({ ...addressForm, last_name: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Address Line 1 *</Label>
                      <Input 
                        value={addressForm.address_line1} 
                        onChange={(e) => setAddressForm({ ...addressForm, address_line1: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Address Line 2</Label>
                      <Input 
                        value={addressForm.address_line2} 
                        onChange={(e) => setAddressForm({ ...addressForm, address_line2: e.target.value })}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>City *</Label>
                        <Input 
                          value={addressForm.city} 
                          onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>State</Label>
                        <Input 
                          value={addressForm.state} 
                          onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Postal Code *</Label>
                        <Input 
                          value={addressForm.postal_code} 
                          onChange={(e) => setAddressForm({ ...addressForm, postal_code: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Country</Label>
                        <Input 
                          value={addressForm.country} 
                          onChange={(e) => setAddressForm({ ...addressForm, country: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Phone</Label>
                      <Input 
                        value={addressForm.phone} 
                        onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => { setAddressDialogOpen(false); resetAddressForm(); }}>
                      Cancel
                    </Button>
                    <Button onClick={handleSaveAddress} disabled={saving}>
                      {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      {editingAddress ? 'Update' : 'Add'}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              {addresses.length === 0 ? (
                <div className="text-center py-12">
                  <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No saved addresses</p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-4">
                  {addresses.map((address) => (
                    <Card key={address.id} className={address.is_default ? 'border-primary' : ''}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <span className="font-medium">{address.label}</span>
                              {address.is_default && (
                                <Badge variant="secondary">Default</Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {address.first_name} {address.last_name}<br />
                              {address.address_line1}<br />
                              {address.address_line2 && <>{address.address_line2}<br /></>}
                              {address.city}, {address.state} {address.postal_code}<br />
                              {address.country}
                            </p>
                          </div>
                          <div className="flex gap-1">
                            <Button variant="ghost" size="icon" onClick={() => openEditAddress(address)}>
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => handleDeleteAddress(address.id)}>
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Profile Tab */}
        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle>Profile</CardTitle>
              <CardDescription>Your account information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground text-sm">First Name</Label>
                  <p className="font-medium">{customer?.first_name || '—'}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground text-sm">Last Name</Label>
                  <p className="font-medium">{customer?.last_name || '—'}</p>
                </div>
              </div>
              <div>
                <Label className="text-muted-foreground text-sm">Email</Label>
                <p className="font-medium">{customer?.email || user.email}</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
