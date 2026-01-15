import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate, Outlet, useLocation } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { ThemeId, applyThemeToDocument } from '@/lib/themes';
import { 
  User, Package, MapPin, Heart, Settings, LogOut, 
  ChevronRight, Loader2, ArrowLeft, ShoppingBag
} from 'lucide-react';

interface CustomerData {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  phone: string | null;
}

interface Order {
  id: string;
  order_number: string;
  status: string;
  total: number;
  created_at: string;
}

export default function CustomerAccountPage() {
  const { storeSlug } = useParams();
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [store, setStore] = useState<{ id: string; name: string; theme: string } | null>(null);
  const [customer, setCustomer] = useState<CustomerData | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
  });

  useEffect(() => {
    if (!user) {
      navigate(`/store/${storeSlug}`);
      return;
    }
    fetchData();
    
    return () => { document.documentElement.removeAttribute('style'); };
  }, [storeSlug, user]);

  async function fetchData() {
    setLoading(true);
    
    const { data: storeData } = await supabase
      .from('stores')
      .select('id, name, theme')
      .eq('slug', storeSlug)
      .eq('is_active', true)
      .maybeSingle();

    if (!storeData) {
      setLoading(false);
      return;
    }
    
    setStore(storeData);
    applyThemeToDocument(storeData.theme as ThemeId, false);

    if (user) {
      const { data: customerData } = await supabase
        .from('customers')
        .select('id, email, first_name, last_name, phone')
        .eq('store_id', storeData.id)
        .eq('user_id', user.id)
        .maybeSingle();

      if (customerData) {
        setCustomer(customerData);
        setForm({
          firstName: customerData.first_name || '',
          lastName: customerData.last_name || '',
          phone: customerData.phone || '',
        });

        const { data: ordersData } = await supabase
          .from('orders')
          .select('id, order_number, status, total, created_at')
          .eq('customer_id', customerData.id)
          .order('created_at', { ascending: false })
          .limit(10);

        setOrders(ordersData || []);
      }
    }
    
    setLoading(false);
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!customer) return;
    
    setSaving(true);
    const { error } = await supabase
      .from('customers')
      .update({
        first_name: form.firstName,
        last_name: form.lastName,
        phone: form.phone || null,
      })
      .eq('id', customer.id);

    if (error) {
      toast({ variant: 'destructive', title: 'Failed to update profile' });
    } else {
      toast({ title: 'Profile updated successfully' });
    }
    setSaving(false);
  }

  const handleSignOut = async () => {
    await signOut();
    navigate(`/store/${storeSlug}`);
  };

  const menuItems = [
    { id: 'overview', label: 'Overview', icon: User, path: '' },
    { id: 'orders', label: 'Orders', icon: Package, path: '/orders' },
    { id: 'addresses', label: 'Addresses', icon: MapPin, path: '/addresses' },
    { id: 'wishlist', label: 'Wishlist', icon: Heart, path: '/wishlist' },
    { id: 'settings', label: 'Settings', icon: Settings, path: '/settings' },
  ];

  const currentPath = location.pathname.replace(`/store/${storeSlug}/account`, '') || '';
  const activeItem = menuItems.find(item => item.path === currentPath) || menuItems[0];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!user || !customer) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4">
        <User className="h-16 w-16 text-muted-foreground/20 mb-4" />
        <h1 className="text-2xl font-semibold mb-2">Please sign in</h1>
        <p className="text-muted-foreground mb-6">Sign in to view your account</p>
        <Button asChild>
          <Link to={`/store/${storeSlug}`}>Go to Store</Link>
        </Button>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-800',
      processing: 'bg-blue-100 text-blue-800',
      shipped: 'bg-purple-100 text-purple-800',
      delivered: 'bg-green-100 text-green-800',
      canceled: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="min-h-screen bg-background" style={{ fontFamily: 'var(--font-body)' }}>
      {/* Header */}
      <header className="border-b sticky top-0 bg-background/95 backdrop-blur z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link 
                to={`/store/${storeSlug}`}
                className="flex items-center gap-2 text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="h-4 w-4" />
                <span className="hidden sm:inline">Back to Store</span>
              </Link>
              <Separator orientation="vertical" className="h-6" />
              <Link 
                to={`/store/${storeSlug}`}
                className="font-semibold text-lg"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {store?.name}
              </Link>
            </div>
            <Button variant="ghost" size="sm" onClick={handleSignOut}>
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-[280px_1fr] gap-8">
          {/* Sidebar Navigation */}
          <aside className="space-y-6">
            {/* User Info */}
            <div className="p-4 bg-muted/30 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="font-medium">
                    {form.firstName || form.lastName 
                      ? `${form.firstName} ${form.lastName}`.trim() 
                      : 'Customer'}
                  </p>
                  <p className="text-sm text-muted-foreground">{customer.email}</p>
                </div>
              </div>
            </div>

            {/* Navigation */}
            <nav className="space-y-1">
              {menuItems.map((item) => (
                <Link
                  key={item.id}
                  to={`/store/${storeSlug}/account${item.path}`}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    activeItem.id === item.id 
                      ? 'bg-primary/10 text-primary' 
                      : 'hover:bg-muted'
                  }`}
                >
                  <item.icon className="h-5 w-5" />
                  <span>{item.label}</span>
                  <ChevronRight className="h-4 w-4 ml-auto" />
                </Link>
              ))}
            </nav>
          </aside>

          {/* Main Content */}
          <main className="space-y-6">
            {/* Overview (default) */}
            {currentPath === '' && (
              <>
                {/* Profile Card */}
                <Card>
                  <CardHeader>
                    <CardTitle>Profile Information</CardTitle>
                    <CardDescription>Update your personal details</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleSaveProfile} className="space-y-4">
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="firstName">First Name</Label>
                          <Input
                            id="firstName"
                            value={form.firstName}
                            onChange={(e) => setForm(p => ({ ...p, firstName: e.target.value }))}
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label htmlFor="lastName">Last Name</Label>
                          <Input
                            id="lastName"
                            value={form.lastName}
                            onChange={(e) => setForm(p => ({ ...p, lastName: e.target.value }))}
                            className="mt-1"
                          />
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" value={customer.email} disabled className="mt-1" />
                      </div>
                      <div>
                        <Label htmlFor="phone">Phone</Label>
                        <Input
                          id="phone"
                          value={form.phone}
                          onChange={(e) => setForm(p => ({ ...p, phone: e.target.value }))}
                          className="mt-1"
                        />
                      </div>
                      <Button type="submit" disabled={saving}>
                        {saving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                        Save Changes
                      </Button>
                    </form>
                  </CardContent>
                </Card>

                {/* Recent Orders */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle>Recent Orders</CardTitle>
                      <CardDescription>Your latest purchases</CardDescription>
                    </div>
                    <Button variant="outline" size="sm" asChild>
                      <Link to={`/store/${storeSlug}/account/orders`}>View All</Link>
                    </Button>
                  </CardHeader>
                  <CardContent>
                    {orders.length === 0 ? (
                      <div className="text-center py-8">
                        <ShoppingBag className="h-12 w-12 text-muted-foreground/20 mx-auto mb-3" />
                        <p className="text-muted-foreground">No orders yet</p>
                        <Button variant="outline" size="sm" className="mt-4" asChild>
                          <Link to={`/store/${storeSlug}`}>Start Shopping</Link>
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {orders.slice(0, 5).map((order) => (
                          <Link
                            key={order.id}
                            to={`/store/${storeSlug}/track-order?order=${order.order_number}`}
                            className="flex items-center justify-between p-3 bg-muted/30 rounded-lg hover:bg-muted/50 transition-colors"
                          >
                            <div>
                              <p className="font-medium">{order.order_number}</p>
                              <p className="text-sm text-muted-foreground">
                                {new Date(order.created_at).toLocaleDateString()}
                              </p>
                            </div>
                            <div className="text-right">
                              <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(order.status)}`}>
                                {order.status}
                              </span>
                              <p className="text-sm font-medium mt-1">${order.total.toFixed(2)}</p>
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </>
            )}

            {/* Orders Page */}
            {currentPath === '/orders' && (
              <Card>
                <CardHeader>
                  <CardTitle>Order History</CardTitle>
                  <CardDescription>View and track all your orders</CardDescription>
                </CardHeader>
                <CardContent>
                  {orders.length === 0 ? (
                    <div className="text-center py-12">
                      <Package className="h-16 w-16 text-muted-foreground/20 mx-auto mb-4" />
                      <p className="text-muted-foreground mb-4">No orders yet</p>
                      <Button asChild>
                        <Link to={`/store/${storeSlug}`}>Start Shopping</Link>
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {orders.map((order) => (
                        <div 
                          key={order.id}
                          className="p-4 border rounded-lg"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div>
                              <p className="font-semibold">{order.order_number}</p>
                              <p className="text-sm text-muted-foreground">
                                Placed on {new Date(order.created_at).toLocaleDateString()}
                              </p>
                            </div>
                            <span className={`text-xs px-3 py-1 rounded-full ${getStatusColor(order.status)}`}>
                              {order.status}
                            </span>
                          </div>
                          <Separator className="my-3" />
                          <div className="flex items-center justify-between">
                            <span className="font-semibold">${order.total.toFixed(2)}</span>
                            <Button size="sm" variant="outline" asChild>
                              <Link to={`/store/${storeSlug}/track-order?order=${order.order_number}`}>
                                Track Order
                              </Link>
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Placeholder for other pages */}
            {currentPath === '/addresses' && (
              <Card>
                <CardHeader>
                  <CardTitle>Saved Addresses</CardTitle>
                  <CardDescription>Manage your delivery addresses</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-center text-muted-foreground py-8">
                    Address management coming soon
                  </p>
                </CardContent>
              </Card>
            )}

            {currentPath === '/wishlist' && (
              <Card>
                <CardHeader>
                  <CardTitle>My Wishlist</CardTitle>
                  <CardDescription>Items you've saved for later</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-center text-muted-foreground py-8">
                    View your saved items in the wishlist drawer
                  </p>
                </CardContent>
              </Card>
            )}

            {currentPath === '/settings' && (
              <Card>
                <CardHeader>
                  <CardTitle>Account Settings</CardTitle>
                  <CardDescription>Manage your account preferences</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 bg-destructive/10 rounded-lg">
                    <h4 className="font-medium text-destructive">Delete Account</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      Permanently delete your account and all data
                    </p>
                    <Button variant="destructive" size="sm" className="mt-3">
                      Delete Account
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
