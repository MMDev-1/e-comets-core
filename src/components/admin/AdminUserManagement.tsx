import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { 
  Loader2, Shield, UserPlus, Trash2, Search, AlertTriangle, Crown, Users, Store,
  Mail, Phone, Calendar, Clock, Eye, UserCheck, UserX
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';

interface UserRole {
  id: string;
  user_id: string;
  role: 'admin' | 'merchant' | 'customer';
  created_at: string;
  profile?: {
    email: string;
    full_name: string | null;
    phone: string | null;
    created_at: string;
    avatar_url: string | null;
  };
}

interface Profile {
  id: string;
  user_id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  created_at: string;
  avatar_url: string | null;
}

interface UserDetail extends Profile {
  roles: string[];
  stores_count: number;
  orders_count: number;
  last_activity?: string;
}

export function AdminUserManagement() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [userRoles, setUserRoles] = useState<UserRole[]>([]);
  const [allUsers, setAllUsers] = useState<UserDetail[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [selectedRole, setSelectedRole] = useState<'admin' | 'merchant' | 'customer'>('merchant');
  const [searchEmail, setSearchEmail] = useState('');
  const [foundUsers, setFoundUsers] = useState<Profile[]>([]);
  const [searching, setSearching] = useState(false);
  const [adding, setAdding] = useState(false);
  const [userExistingRoles, setUserExistingRoles] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState('all-users');
  const [selectedUserDetail, setSelectedUserDetail] = useState<UserDetail | null>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);

  useEffect(() => {
    if (user) checkAdminAndFetch();
  }, [user]);

  async function checkAdminAndFetch() {
    if (!user) return;

    const { data: roleData } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .eq('role', 'admin')
      .maybeSingle();

    if (!roleData) {
      setIsAdmin(false);
      setLoading(false);
      return;
    }

    setIsAdmin(true);
    await fetchData();
  }

  async function fetchData() {
    // Fetch all profiles
    const { data: profiles } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    // Fetch all roles
    const { data: rolesData } = await supabase
      .from('user_roles')
      .select('*')
      .order('created_at', { ascending: false });

    if (profiles) {
      const enrichedUsers = await Promise.all(
        profiles.map(async (profile) => {
          const userRolesForProfile = rolesData?.filter(r => r.user_id === profile.user_id) || [];
          
          // Get stores count for merchants
          const { count: storesCount } = await supabase
            .from('stores')
            .select('*', { count: 'exact', head: true })
            .eq('owner_id', profile.user_id);

          // Get orders count
          const { count: ordersCount } = await supabase
            .from('orders')
            .select('*', { count: 'exact', head: true })
            .eq('customer_id', profile.user_id);

          return {
            ...profile,
            roles: userRolesForProfile.map(r => r.role),
            stores_count: storesCount || 0,
            orders_count: ordersCount || 0,
          } as UserDetail;
        })
      );
      setAllUsers(enrichedUsers);
    }

    if (rolesData) {
      const enrichedRoles = await Promise.all(
        rolesData.map(async (role) => {
          const { data: profileData } = await supabase
            .from('profiles')
            .select('email, full_name, phone, created_at, avatar_url')
            .eq('user_id', role.user_id)
            .maybeSingle();
          return { ...role, profile: profileData };
        })
      );
      setUserRoles(enrichedRoles);
    }

    setLoading(false);
  }

  async function searchUsers() {
    if (!searchEmail.trim()) return;
    
    setSearching(true);
    setSelectedUserId('');
    setUserExistingRoles([]);
    
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .ilike('email', `%${searchEmail}%`)
      .limit(10);

    setFoundUsers(data || []);
    setSearching(false);
  }

  async function selectUser(userId: string) {
    setSelectedUserId(userId);
    
    const { data: roles } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', userId);
    
    setUserExistingRoles(roles?.map(r => r.role) || []);
  }

  function canAssignRole(role: string): { allowed: boolean; reason?: string } {
    if (role === 'admin') {
      if (userExistingRoles.includes('merchant')) {
        return { allowed: false, reason: 'Cannot assign admin role to a merchant.' };
      }
      if (userExistingRoles.includes('customer')) {
        return { allowed: false, reason: 'Cannot assign admin role to a customer.' };
      }
    }
    
    if (role === 'merchant') {
      if (userExistingRoles.includes('admin')) {
        return { allowed: false, reason: 'Admins cannot become merchants.' };
      }
      if (userExistingRoles.includes('customer')) {
        return { allowed: false, reason: 'Customers cannot become merchants.' };
      }
    }
    
    if (role === 'customer') {
      if (userExistingRoles.includes('admin')) {
        return { allowed: false, reason: 'Admins cannot become customers.' };
      }
      if (userExistingRoles.includes('merchant')) {
        return { allowed: false, reason: 'Merchants cannot become customers.' };
      }
    }
    
    return { allowed: true };
  }

  async function addRole() {
    if (!selectedUserId || !selectedRole) {
      toast({ title: 'Error', description: 'Please select a user and role', variant: 'destructive' });
      return;
    }

    const validation = canAssignRole(selectedRole);
    if (!validation.allowed) {
      toast({ title: 'Role Conflict', description: validation.reason, variant: 'destructive' });
      return;
    }

    setAdding(true);

    const { data: existingRole } = await supabase
      .from('user_roles')
      .select('id')
      .eq('user_id', selectedUserId)
      .eq('role', selectedRole)
      .maybeSingle();

    if (existingRole) {
      toast({ title: 'Error', description: 'User already has this role', variant: 'destructive' });
      setAdding(false);
      return;
    }

    const { error } = await supabase
      .from('user_roles')
      .insert({ user_id: selectedUserId, role: selectedRole });

    if (error) {
      toast({ title: 'Error', description: 'Failed to add role', variant: 'destructive' });
    } else {
      toast({ title: 'Role added successfully!' });
      setDialogOpen(false);
      setSelectedUserId('');
      setSearchEmail('');
      setFoundUsers([]);
      setUserExistingRoles([]);
      fetchData();
    }

    setAdding(false);
  }

  async function removeRole(roleId: string, roleType: string, userId: string) {
    if (userId === user?.id && roleType === 'admin') {
      toast({ title: 'Error', description: 'You cannot remove your own admin role', variant: 'destructive' });
      return;
    }

    if (roleType === 'merchant') {
      const { data: store } = await supabase
        .from('stores')
        .select('id, name')
        .eq('owner_id', userId)
        .maybeSingle();
      
      if (store) {
        toast({ 
          title: 'Cannot Remove Role', 
          description: `User owns store "${store.name}". Delete the store first.`, 
          variant: 'destructive' 
        });
        return;
      }
    }

    const { error } = await supabase
      .from('user_roles')
      .delete()
      .eq('id', roleId);

    if (error) {
      toast({ title: 'Error', description: 'Failed to remove role', variant: 'destructive' });
    } else {
      toast({ title: 'Role removed!' });
      fetchData();
    }
  }

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'admin':
        return <Badge className="bg-purple-500 hover:bg-purple-600"><Crown className="h-3 w-3 mr-1" />Admin</Badge>;
      case 'merchant':
        return <Badge className="bg-blue-500 hover:bg-blue-600"><Store className="h-3 w-3 mr-1" />Merchant</Badge>;
      case 'customer':
        return <Badge variant="secondary"><Users className="h-3 w-3 mr-1" />Customer</Badge>;
      default:
        return <Badge variant="outline">{role}</Badge>;
    }
  };

  const filteredUsers = allUsers.filter(u => 
    u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.full_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredRoles = userRoles.filter(role => 
    role.profile?.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    role.profile?.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    role.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const adminCount = userRoles.filter(r => r.role === 'admin').length;
  const merchantCount = userRoles.filter(r => r.role === 'merchant').length;
  const customerCount = userRoles.filter(r => r.role === 'customer').length;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <AlertTriangle className="h-12 w-12 text-destructive mb-4" />
        <h2 className="text-xl font-bold mb-2">Access Denied</h2>
        <p className="text-muted-foreground">You don't have admin permissions.</p>
      </div>
    );
  }

  const roleValidation = selectedUserId ? canAssignRole(selectedRole) : { allowed: true };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Shield className="h-6 w-6 text-muted-foreground" />
            User Management
          </h2>
          <p className="text-muted-foreground">Manage users and their roles</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <UserPlus className="h-4 w-4 mr-2" />
              Assign Role
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Assign Role to User</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Search User by Email</Label>
                <div className="flex gap-2">
                  <Input
                    value={searchEmail}
                    onChange={(e) => setSearchEmail(e.target.value)}
                    placeholder="Enter email address..."
                    onKeyDown={(e) => e.key === 'Enter' && searchUsers()}
                  />
                  <Button onClick={searchUsers} disabled={searching}>
                    {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                  </Button>
                </div>
              </div>

              {foundUsers.length > 0 && (
                <div className="space-y-2">
                  <Label>Select User</Label>
                  <div className="border rounded-lg max-h-40 overflow-y-auto">
                    {foundUsers.map((profile) => (
                      <button
                        key={profile.user_id}
                        onClick={() => selectUser(profile.user_id)}
                        className={`w-full p-3 text-left hover:bg-muted transition-colors ${
                          selectedUserId === profile.user_id ? 'bg-primary/10 border-l-2 border-primary' : ''
                        }`}
                      >
                        <p className="font-medium">{profile.email}</p>
                        {profile.full_name && (
                          <p className="text-sm text-muted-foreground">{profile.full_name}</p>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {selectedUserId && userExistingRoles.length > 0 && (
                <div className="space-y-2">
                  <Label>Current Roles</Label>
                  <div className="flex gap-2">
                    {userExistingRoles.map(role => getRoleBadge(role))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label>Role to Assign</Label>
                <Select value={selectedRole} onValueChange={(v) => setSelectedRole(v as any)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">
                      <div className="flex items-center gap-2">
                        <Crown className="h-4 w-4" />
                        Admin (Platform Manager)
                      </div>
                    </SelectItem>
                    <SelectItem value="merchant">
                      <div className="flex items-center gap-2">
                        <Store className="h-4 w-4" />
                        Merchant (Store Owner)
                      </div>
                    </SelectItem>
                    <SelectItem value="customer">
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        Customer (Shopper)
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {selectedUserId && !roleValidation.allowed && (
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>Role Conflict</AlertTitle>
                  <AlertDescription>{roleValidation.reason}</AlertDescription>
                </Alert>
              )}

              <Button 
                onClick={addRole} 
                disabled={!selectedUserId || adding || !roleValidation.allowed} 
                className="w-full"
              >
                {adding && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Assign Role
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-muted">
                <Users className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <div className="text-2xl font-bold">{allUsers.length}</div>
                <p className="text-sm text-muted-foreground">Total Users</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900">
                <Crown className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{adminCount}</div>
                <p className="text-sm text-muted-foreground">Admins</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900">
                <Store className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{merchantCount}</div>
                <p className="text-sm text-muted-foreground">Merchants</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-muted">
                <Users className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <div className="text-2xl font-bold">{customerCount}</div>
                <p className="text-sm text-muted-foreground">Customers</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900">
                <UserCheck className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{allUsers.filter(u => u.roles.length > 0).length}</div>
                <p className="text-sm text-muted-foreground">With Roles</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all-users">All Users</TabsTrigger>
          <TabsTrigger value="roles">Role Assignments</TabsTrigger>
        </TabsList>

        <TabsContent value="all-users" className="mt-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>All Registered Users</CardTitle>
                  <CardDescription>Complete list of all users with their details</CardDescription>
                </div>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search users..."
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
                    <TableHead>User</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Roles</TableHead>
                    <TableHead>Stores</TableHead>
                    <TableHead>Registered</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map((userItem) => (
                    <TableRow key={userItem.user_id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                            {userItem.avatar_url ? (
                              <img src={userItem.avatar_url} alt="" className="h-10 w-10 rounded-full object-cover" />
                            ) : (
                              <span className="text-sm font-medium">
                                {(userItem.full_name || userItem.email)[0].toUpperCase()}
                              </span>
                            )}
                          </div>
                          <div>
                            <p className="font-medium">{userItem.full_name || 'No name'}</p>
                            <p className="text-xs text-muted-foreground">ID: {userItem.user_id.slice(0, 8)}...</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{userItem.email}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {userItem.phone ? (
                          <div className="flex items-center gap-2">
                            <Phone className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm">{userItem.phone}</span>
                          </div>
                        ) : (
                          <span className="text-muted-foreground text-sm">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {userItem.roles.length > 0 ? (
                            userItem.roles.map(role => (
                              <span key={role}>{getRoleBadge(role)}</span>
                            ))
                          ) : (
                            <Badge variant="outline" className="text-muted-foreground">
                              <UserX className="h-3 w-3 mr-1" />
                              No role
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {userItem.stores_count > 0 ? (
                          <Badge variant="outline">{userItem.stores_count} stores</Badge>
                        ) : (
                          <span className="text-muted-foreground text-sm">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="text-sm">{format(new Date(userItem.created_at), 'MMM d, yyyy')}</p>
                            <p className="text-xs text-muted-foreground">
                              {formatDistanceToNow(new Date(userItem.created_at), { addSuffix: true })}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setSelectedUserDetail(userItem);
                            setDetailDialogOpen(true);
                          }}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {filteredUsers.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                        No users found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="roles" className="mt-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Role Assignments</CardTitle>
                  <CardDescription>Manage user role assignments</CardDescription>
                </div>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search..."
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
                    <TableHead>User</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Assigned</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRoles.map((role) => (
                    <TableRow key={role.id}>
                      <TableCell>
                        <p className="font-medium">{role.profile?.full_name || 'No name'}</p>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm">{role.profile?.email || 'Unknown'}</span>
                      </TableCell>
                      <TableCell>{getRoleBadge(role.role)}</TableCell>
                      <TableCell>
                        <span className="text-sm">{format(new Date(role.created_at), 'MMM d, yyyy')}</span>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeRole(role.id, role.role, role.user_id)}
                          disabled={role.user_id === user?.id && role.role === 'admin'}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* User Detail Dialog */}
      <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>User Details</DialogTitle>
          </DialogHeader>
          {selectedUserDetail && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
                  {selectedUserDetail.avatar_url ? (
                    <img src={selectedUserDetail.avatar_url} alt="" className="h-16 w-16 rounded-full object-cover" />
                  ) : (
                    <span className="text-2xl font-medium">
                      {(selectedUserDetail.full_name || selectedUserDetail.email)[0].toUpperCase()}
                    </span>
                  )}
                </div>
                <div>
                  <h3 className="font-semibold text-lg">{selectedUserDetail.full_name || 'No name'}</h3>
                  <p className="text-muted-foreground">{selectedUserDetail.email}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Phone</p>
                  <p className="font-medium">{selectedUserDetail.phone || 'Not provided'}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">User ID</p>
                  <p className="font-mono text-sm">{selectedUserDetail.user_id}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Registered</p>
                  <p className="font-medium">{format(new Date(selectedUserDetail.created_at), 'PPpp')}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Stores Owned</p>
                  <p className="font-medium">{selectedUserDetail.stores_count}</p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Roles</p>
                <div className="flex gap-2">
                  {selectedUserDetail.roles.length > 0 ? (
                    selectedUserDetail.roles.map(role => getRoleBadge(role))
                  ) : (
                    <Badge variant="outline">No roles assigned</Badge>
                  )}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
