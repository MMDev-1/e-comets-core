// V2 Account Page Template
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  User,
  Package,
  Heart,
  MapPin,
  CreditCard,
  Settings,
  LogOut,
  ChevronRight,
  Eye,
} from 'lucide-react';
import { V2Header, V2Footer, V2Breadcrumbs } from '@/components/storefront/v2';
import { Category } from '../V2CategoryGrid';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

export interface CustomerOrder {
  id: string;
  orderNumber: string;
  date: string;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'canceled';
  total: number;
  itemCount: number;
  items?: Array<{
    name: string;
    image: string;
    quantity: number;
    price: number;
  }>;
}

export interface CustomerAddress {
  id: string;
  label: string;
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone?: string;
  isDefault?: boolean;
}

export interface WishlistItem {
  id: string;
  productId: string;
  name: string;
  slug: string;
  image: string;
  price: number;
  compareAtPrice?: number;
  inStock?: boolean;
}

export interface V2AccountPageProps {
  store: {
    name: string;
    logo?: string;
  };
  categories: Category[];
  customer: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    avatar?: string;
    createdAt: string;
  };
  orders: CustomerOrder[];
  addresses: CustomerAddress[];
  wishlist: WishlistItem[];
  cartItemCount?: number;
  wishlistCount?: number;
  currency?: string;
  onUpdateProfile?: (data: { firstName: string; lastName: string; phone?: string }) => Promise<void>;
  onChangePassword?: (data: { currentPassword: string; newPassword: string }) => Promise<void>;
  onAddAddress?: (address: Omit<CustomerAddress, 'id'>) => Promise<void>;
  onUpdateAddress?: (id: string, address: Partial<CustomerAddress>) => Promise<void>;
  onDeleteAddress?: (id: string) => Promise<void>;
  onRemoveFromWishlist?: (productId: string) => void;
  onAddToCart?: (productId: string) => void;
  onLogout?: () => void;
}

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-800',
  processing: 'bg-blue-100 text-blue-800',
  shipped: 'bg-purple-100 text-purple-800',
  delivered: 'bg-green-100 text-green-800',
  canceled: 'bg-red-100 text-red-800',
};

export function V2AccountPage({
  store,
  categories,
  customer,
  orders,
  addresses,
  wishlist,
  cartItemCount = 0,
  wishlistCount = 0,
  currency = '$',
  onUpdateProfile,
  onChangePassword,
  onAddAddress,
  onUpdateAddress,
  onDeleteAddress,
  onRemoveFromWishlist,
  onAddToCart,
  onLogout,
}: V2AccountPageProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    firstName: customer.firstName,
    lastName: customer.lastName,
    phone: customer.phone || '',
  });

  const handleProfileSubmit = async () => {
    await onUpdateProfile?.(profileForm);
    setIsEditingProfile(false);
  };

  const menuItems = [
    { id: 'overview', label: 'Overview', icon: User },
    { id: 'orders', label: 'Orders', icon: Package, count: orders.length },
    { id: 'wishlist', label: 'Wishlist', icon: Heart, count: wishlist.length },
    { id: 'addresses', label: 'Addresses', icon: MapPin, count: addresses.length },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-background">
      <V2Header
        storeName={store.name}
        logo={store.logo}
        navigation={categories.map(c => ({ id: c.id, label: c.name, href: `/categories/${c.slug}` }))}
        cartCount={cartItemCount}
        wishlistCount={wishlistCount}
      />

      <div className="container px-4 py-8">
        <V2Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Account', href: '/account' },
          ]}
        />

        <div className="mt-6 flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <aside className="lg:w-64 flex-shrink-0">
            <Card>
              <CardContent className="p-6">
                {/* Profile Header */}
                <div className="flex items-center gap-4 mb-6">
                  <Avatar className="h-14 w-14">
                    <AvatarImage src={customer.avatar} />
                    <AvatarFallback>
                      {customer.firstName[0]}
                      {customer.lastName[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold text-foreground">
                      {customer.firstName} {customer.lastName}
                    </p>
                    <p className="text-sm text-muted-foreground">{customer.email}</p>
                  </div>
                </div>

                {/* Menu */}
                <nav className="space-y-1">
                  {menuItems.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={cn(
                        'w-full flex items-center justify-between p-3 rounded-lg transition-colors',
                        activeTab === item.id
                          ? 'bg-primary text-primary-foreground'
                          : 'hover:bg-muted text-foreground'
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <item.icon className="h-5 w-5" />
                        <span>{item.label}</span>
                      </div>
                      {item.count !== undefined && (
                        <Badge variant={activeTab === item.id ? 'secondary' : 'outline'}>
                          {item.count}
                        </Badge>
                      )}
                    </button>
                  ))}
                  <button
                    onClick={onLogout}
                    className="w-full flex items-center gap-3 p-3 rounded-lg text-destructive hover:bg-destructive/10 transition-colors"
                  >
                    <LogOut className="h-5 w-5" />
                    <span>Logout</span>
                  </button>
                </nav>
              </CardContent>
            </Card>
          </aside>

          {/* Main Content */}
          <main className="flex-1">
            {/* Overview */}
            {activeTab === 'overview' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <h1 className="text-2xl font-bold">Welcome, {customer.firstName}!</h1>

                {/* Stats */}
                <div className="grid sm:grid-cols-3 gap-4">
                  <Card>
                    <CardContent className="p-6 text-center">
                      <Package className="h-8 w-8 mx-auto mb-2 text-primary" />
                      <p className="text-2xl font-bold">{orders.length}</p>
                      <p className="text-sm text-muted-foreground">Total Orders</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-6 text-center">
                      <Heart className="h-8 w-8 mx-auto mb-2 text-primary" />
                      <p className="text-2xl font-bold">{wishlist.length}</p>
                      <p className="text-sm text-muted-foreground">Wishlist Items</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-6 text-center">
                      <MapPin className="h-8 w-8 mx-auto mb-2 text-primary" />
                      <p className="text-2xl font-bold">{addresses.length}</p>
                      <p className="text-sm text-muted-foreground">Saved Addresses</p>
                    </CardContent>
                  </Card>
                </div>

                {/* Recent Orders */}
                <Card>
                  <CardHeader>
                    <CardTitle>Recent Orders</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {orders.slice(0, 3).length > 0 ? (
                      <div className="space-y-4">
                        {orders.slice(0, 3).map((order) => (
                          <div
                            key={order.id}
                            className="flex items-center justify-between p-4 border border-border rounded-lg"
                          >
                            <div>
                              <p className="font-medium">#{order.orderNumber}</p>
                              <p className="text-sm text-muted-foreground">{order.date}</p>
                            </div>
                            <div className="text-right">
                              <Badge className={statusColors[order.status]}>
                                {order.status}
                              </Badge>
                              <p className="text-sm font-medium mt-1">
                                {currency}{order.total.toFixed(2)}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted-foreground">No orders yet.</p>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Orders */}
            {activeTab === 'orders' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <h1 className="text-2xl font-bold">Order History</h1>

                {orders.length > 0 ? (
                  <div className="space-y-4">
                    {orders.map((order) => (
                      <Card key={order.id}>
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between mb-4">
                            <div>
                              <p className="font-semibold">Order #{order.orderNumber}</p>
                              <p className="text-sm text-muted-foreground">{order.date}</p>
                            </div>
                            <div className="text-right">
                              <Badge className={statusColors[order.status]}>
                                {order.status}
                              </Badge>
                              <p className="text-lg font-semibold mt-1">
                                {currency}{order.total.toFixed(2)}
                              </p>
                            </div>
                          </div>
                          {order.items && (
                            <div className="flex gap-2 overflow-x-auto pb-2">
                              {order.items.map((item, idx) => (
                                <img
                                  key={idx}
                                  src={item.image}
                                  alt={item.name}
                                  className="w-16 h-16 rounded-md object-cover flex-shrink-0"
                                />
                              ))}
                            </div>
                          )}
                          <div className="flex gap-2 mt-4">
                            <Button variant="outline" size="sm">
                              <Eye className="h-4 w-4 mr-1" />
                              View Details
                            </Button>
                            {order.status === 'delivered' && (
                              <Button variant="outline" size="sm">
                                Reorder
                              </Button>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Card>
                    <CardContent className="p-12 text-center">
                      <Package className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                      <p className="text-lg font-medium mb-2">No orders yet</p>
                      <p className="text-muted-foreground mb-4">
                        Start shopping to see your orders here
                      </p>
                      <Button>Start Shopping</Button>
                    </CardContent>
                  </Card>
                )}
              </motion.div>
            )}

            {/* Wishlist */}
            {activeTab === 'wishlist' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <h1 className="text-2xl font-bold">My Wishlist</h1>

                {wishlist.length > 0 ? (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {wishlist.map((item) => (
                      <Card key={item.id}>
                        <CardContent className="p-4">
                          <a href={`/products/${item.slug}`}>
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-full aspect-square object-cover rounded-lg mb-4"
                            />
                          </a>
                          <a
                            href={`/products/${item.slug}`}
                            className="font-medium hover:text-primary transition-colors line-clamp-2"
                          >
                            {item.name}
                          </a>
                          <div className="flex items-center gap-2 mt-2">
                            <span className="font-semibold">{currency}{item.price.toFixed(2)}</span>
                            {item.compareAtPrice && (
                              <span className="text-sm text-muted-foreground line-through">
                                {currency}{item.compareAtPrice.toFixed(2)}
                              </span>
                            )}
                          </div>
                          <div className="flex gap-2 mt-4">
                            <Button
                              className="flex-1"
                              size="sm"
                              disabled={!item.inStock}
                              onClick={() => onAddToCart?.(item.productId)}
                            >
                              {item.inStock ? 'Add to Cart' : 'Out of Stock'}
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => onRemoveFromWishlist?.(item.productId)}
                            >
                              Remove
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Card>
                    <CardContent className="p-12 text-center">
                      <Heart className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                      <p className="text-lg font-medium mb-2">Your wishlist is empty</p>
                      <p className="text-muted-foreground mb-4">
                        Save items you love to buy later
                      </p>
                      <Button>Explore Products</Button>
                    </CardContent>
                  </Card>
                )}
              </motion.div>
            )}

            {/* Addresses */}
            {activeTab === 'addresses' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h1 className="text-2xl font-bold">Saved Addresses</h1>
                  <Button>Add New Address</Button>
                </div>

                {addresses.length > 0 ? (
                  <div className="grid sm:grid-cols-2 gap-4">
                    {addresses.map((address) => (
                      <Card key={address.id}>
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between mb-4">
                            <div>
                              <p className="font-semibold">{address.label}</p>
                              {address.isDefault && (
                                <Badge variant="secondary" className="mt-1">
                                  Default
                                </Badge>
                              )}
                            </div>
                          </div>
                          <div className="text-sm text-muted-foreground space-y-1">
                            <p>
                              {address.firstName} {address.lastName}
                            </p>
                            <p>{address.address}</p>
                            <p>
                              {address.city}, {address.state} {address.postalCode}
                            </p>
                            <p>{address.country}</p>
                            {address.phone && <p>{address.phone}</p>}
                          </div>
                          <div className="flex gap-2 mt-4">
                            <Button variant="outline" size="sm">
                              Edit
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => onDeleteAddress?.(address.id)}
                            >
                              Delete
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Card>
                    <CardContent className="p-12 text-center">
                      <MapPin className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                      <p className="text-lg font-medium mb-2">No addresses saved</p>
                      <p className="text-muted-foreground mb-4">
                        Add an address for faster checkout
                      </p>
                      <Button>Add Address</Button>
                    </CardContent>
                  </Card>
                )}
              </motion.div>
            )}

            {/* Settings */}
            {activeTab === 'settings' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <h1 className="text-2xl font-bold">Account Settings</h1>

                {/* Profile */}
                <Card>
                  <CardHeader>
                    <CardTitle>Profile Information</CardTitle>
                    <CardDescription>Update your personal details</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <Label>First Name</Label>
                        <Input
                          value={profileForm.firstName}
                          onChange={(e) =>
                            setProfileForm((p) => ({ ...p, firstName: e.target.value }))
                          }
                          disabled={!isEditingProfile}
                        />
                      </div>
                      <div>
                        <Label>Last Name</Label>
                        <Input
                          value={profileForm.lastName}
                          onChange={(e) =>
                            setProfileForm((p) => ({ ...p, lastName: e.target.value }))
                          }
                          disabled={!isEditingProfile}
                        />
                      </div>
                    </div>
                    <div>
                      <Label>Email</Label>
                      <Input value={customer.email} disabled />
                      <p className="text-xs text-muted-foreground mt-1">
                        Email cannot be changed
                      </p>
                    </div>
                    <div>
                      <Label>Phone</Label>
                      <Input
                        value={profileForm.phone}
                        onChange={(e) =>
                          setProfileForm((p) => ({ ...p, phone: e.target.value }))
                        }
                        disabled={!isEditingProfile}
                      />
                    </div>
                    <div className="flex gap-2">
                      {isEditingProfile ? (
                        <>
                          <Button onClick={handleProfileSubmit}>Save Changes</Button>
                          <Button variant="outline" onClick={() => setIsEditingProfile(false)}>
                            Cancel
                          </Button>
                        </>
                      ) : (
                        <Button variant="outline" onClick={() => setIsEditingProfile(true)}>
                          Edit Profile
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Password */}
                <Card>
                  <CardHeader>
                    <CardTitle>Change Password</CardTitle>
                    <CardDescription>Update your password to keep your account secure</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label>Current Password</Label>
                      <Input type="password" />
                    </div>
                    <div>
                      <Label>New Password</Label>
                      <Input type="password" />
                    </div>
                    <div>
                      <Label>Confirm New Password</Label>
                      <Input type="password" />
                    </div>
                    <Button>Update Password</Button>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </main>
        </div>
      </div>

      <V2Footer storeName={store.name} />
    </div>
  );
}
