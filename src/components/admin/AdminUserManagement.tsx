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
import { isLaravelAuthEnabled, laravelApiJson } from '@/lib/laravelApi';
import { 
  Loader2, Shield, UserPlus, Trash2, Search, AlertTriangle, Crown, Users, Store,
  Mail, Phone, Calendar, Clock, Eye, UserCheck, UserX, Download, RefreshCw,
  CheckCircle, XCircle, Send, MoreHorizontal, Edit, UserMinus
} from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { format, formatDistanceToNow } from 'date-fns';

interface UserData {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  created_at: string;
  last_sign_in_at: string | null;
  email_confirmed_at: string | null;
  roles: string[];
  stores: {
    id: string;
    name: string;
    slug: string;
    is_active: boolean;
    subscription_plan: string;
    subscription_status: string;
    created_at: string;
  }[];
  stores_count: number;
  products_count: number;
  orders_count: number;
  customer_orders_count: number;
  total_revenue: number;
  has_profile: boolean;
}

export function AdminUserManagement() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [allUsers, setAllUsers] = useState<UserData[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [selectedRole, setSelectedRole] = useState<'admin' | 'merchant' | 'customer'>('merchant');
  const [searchEmail, setSearchEmail] = useState('');
  const [foundUsers, setFoundUsers] = useState<UserData[]>([]);
  const [searching, setSearching] = useState(false);
  const [adding, setAdding] = useState(false);
  const [userExistingRoles, setUserExistingRoles] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState('all-users');
  const [selectedUserDetail, setSelectedUserDetail] = useState<UserData | null>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [filterRole, setFilterRole] = useState<string>('all');
  
  // Invite admin states
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteFullName, setInviteFullName] = useState('');
  const [inviting, setInviting] = useState(false);
  
  // Delete confirmation states
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<{ id: string; email: string; role: string } | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (user) checkAdminAndFetch();
  }, [user]);

  async function checkAdminAndFetch() {
    if (!user) return;

    if (isLaravelAuthEnabled()) {
      const roles = (user.user_metadata as { laravel_roles?: string[] } | undefined)?.laravel_roles ?? [];
      if (!roles.includes('admin')) {
        setIsAdmin(false);
        setLoading(false);
        return;
      }
      setIsAdmin(true);
      await fetchData();
      return;
    }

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
    setLoading(true);
    
    try {
      if (isLaravelAuthEnabled()) {
        const res = await laravelApiJson<{
          data: Array<{
            id: string;
            name: string;
            email: string;
            created_at: string | null;
            roles: string[];
          }>;
        }>('/api/v1/admin/users?per_page=100');

        const mapped: UserData[] = res.data.map((u) => {
          const roles = Array.isArray(u.roles) ? u.roles : [];
          return {
            id: u.id,
            email: u.email,
            full_name: u.name,
            phone: null,
            avatar_url: null,
            created_at: u.created_at ?? new Date().toISOString(),
            last_sign_in_at: null,
            email_confirmed_at: null,
            roles,
            stores: [],
            stores_count: 0,
            products_count: 0,
            orders_count: 0,
            customer_orders_count: 0,
            total_revenue: 0,
            has_profile: true,
          };
        });
        setAllUsers(mapped);
        return;
      }

      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        toast({ title: 'Error', description: 'Not authenticated', variant: 'destructive' });
        setLoading(false);
        return;
      }

      const response = await supabase.functions.invoke('get-all-users', {
        headers: {
          Authorization: `Bearer ${sessionData.session.access_token}`,
        },
      });

      if (response.error) {
        console.error('Error fetching users:', response.error);
        toast({ title: 'Error', description: 'Failed to fetch users', variant: 'destructive' });
        setLoading(false);
        return;
      }

      setAllUsers(response.data.users || []);
    } catch (error) {
      console.error('Error:', error);
      toast({ title: 'Error', description: 'Failed to fetch users', variant: 'destructive' });
    }
    
    setLoading(false);
  }

  function searchUsers() {
    if (!searchEmail.trim()) {
      setFoundUsers([]);
      return;
    }
    
    setSearching(true);
    setSelectedUserId('');
    setUserExistingRoles([]);
    
    const results = allUsers.filter(u => 
      u.email.toLowerCase().includes(searchEmail.toLowerCase()) ||
      u.full_name?.toLowerCase().includes(searchEmail.toLowerCase())
    );

    setFoundUsers(results);
    setSearching(false);
  }

  function selectUser(userId: string) {
    setSelectedUserId(userId);
    const user = allUsers.find(u => u.id === userId);
    setUserExistingRoles(user?.roles || []);
  }

  function canAssignRole(role: string): { allowed: boolean; reason?: string } {
    if (userExistingRoles.includes(role)) {
      return { allowed: false, reason: 'User already has this role.' };
    }
    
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

    const { error } = await supabase
      .from('user_roles')
      .insert({ user_id: selectedUserId, role: selectedRole as 'admin' | 'merchant' | 'customer' });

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

  async function removeRole(userId: string, role: string) {
    if (userId === user?.id && role === 'admin') {
      toast({ title: 'Error', description: 'You cannot remove your own admin role', variant: 'destructive' });
      return;
    }

    if (role === 'merchant') {
      const userData = allUsers.find(u => u.id === userId);
      if (userData && userData.stores_count > 0) {
        toast({ 
          title: 'Cannot Remove Role', 
          description: `User owns ${userData.stores_count} store(s). Delete the stores first.`, 
          variant: 'destructive' 
        });
        return;
      }
    }

    const { error } = await supabase
      .from('user_roles')
      .delete()
      .eq('user_id', userId)
      .eq('role', role as 'admin' | 'merchant' | 'customer');

    if (error) {
      toast({ title: 'Error', description: 'Failed to remove role', variant: 'destructive' });
    } else {
      toast({ title: 'Role removed!' });
      fetchData();
    }
  }

  async function confirmDeleteRole() {
    if (!userToDelete) return;
    
    setDeleting(true);
    
    const { error } = await supabase
      .from('user_roles')
      .delete()
      .eq('user_id', userToDelete.id)
      .eq('role', userToDelete.role as 'admin' | 'merchant' | 'customer');

    if (error) {
      toast({ title: 'Error', description: 'Failed to remove admin role', variant: 'destructive' });
    } else {
      toast({ title: 'Admin role removed', description: `${userToDelete.email} is no longer an admin` });
      fetchData();
    }
    
    setDeleting(false);
    setDeleteConfirmOpen(false);
    setUserToDelete(null);
  }

  function handleRemoveAdminRole(userId: string, email: string) {
    if (userId === user?.id) {
      toast({ title: 'Error', description: 'You cannot remove your own admin role', variant: 'destructive' });
      return;
    }
    setUserToDelete({ id: userId, email, role: 'admin' });
    setDeleteConfirmOpen(true);
  }

  async function inviteAdmin() {
    if (!inviteEmail.trim()) {
      toast({ title: 'Error', description: 'Email is required', variant: 'destructive' });
      return;
    }

    setInviting(true);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        toast({ title: 'Error', description: 'Not authenticated', variant: 'destructive' });
        setInviting(false);
        return;
      }

      const response = await supabase.functions.invoke('invite-admin', {
        headers: {
          Authorization: `Bearer ${sessionData.session.access_token}`,
        },
        body: {
          email: inviteEmail.trim(),
          fullName: inviteFullName.trim() || undefined,
        },
      });

      if (response.error) {
        console.error('Invite error:', response.error);
        toast({ 
          title: 'Error', 
          description: response.error.message || 'Failed to invite admin', 
          variant: 'destructive' 
        });
      } else if (response.data?.error) {
        toast({ 
          title: 'Error', 
          description: response.data.error, 
          variant: 'destructive' 
        });
      } else {
        toast({ 
          title: 'Admin invited!', 
          description: response.data?.message || 'Invitation sent successfully' 
        });
        setInviteDialogOpen(false);
        setInviteEmail('');
        setInviteFullName('');
        fetchData();
      }
    } catch (error) {
      console.error('Error:', error);
      toast({ title: 'Error', description: 'Failed to invite admin', variant: 'destructive' });
    }
    setInviting(false);
  }

  function exportToCSV() {
    const headers = [
      'Email',
      'Full Name',
      'Phone',
      'Roles',
      'Stores',
      'Products',
      'Orders',
      'Revenue',
      'Email Verified',
      'Last Sign In',
      'Registered At',
    ];

    const rows = filteredUsers.map(u => [
      u.email,
      u.full_name || '',
      u.phone || '',
      u.roles.join('; ') || 'No role',
      u.stores.map(s => s.name).join('; ') || 'No stores',
      u.products_count.toString(),
      u.orders_count.toString(),
      `$${u.total_revenue.toFixed(2)}`,
      u.email_confirmed_at ? 'Yes' : 'No',
      u.last_sign_in_at ? format(new Date(u.last_sign_in_at), 'yyyy-MM-dd HH:mm') : 'Never',
      format(new Date(u.created_at), 'yyyy-MM-dd HH:mm'),
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `users-export-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast({ title: 'Export complete', description: `Exported ${rows.length} users to CSV` });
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

  // This page now shows only admins
  const adminUsers = allUsers.filter(u => u.roles.includes('admin'));
  
  const filteredUsers = adminUsers.filter(u => {
    const matchesSearch = 
      u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.full_name?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const adminCount = adminUsers.length;
  const merchantCount = allUsers.filter(u => u.roles.includes('merchant')).length;
  const customerCount = allUsers.filter(u => u.roles.includes('customer')).length;
  const noRoleCount = allUsers.filter(u => u.roles.length === 0).length;
  const withStoreCount = allUsers.filter(u => u.stores_count > 0).length;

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
            <Crown className="h-6 w-6 text-primary" />
            Admin Users
          </h2>
          <p className="text-muted-foreground">Manage platform administrators</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={fetchData}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button variant="outline" onClick={exportToCSV}>
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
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
                      {foundUsers.map((u) => (
                        <button
                          key={u.id}
                          onClick={() => selectUser(u.id)}
                          className={`w-full p-3 text-left hover:bg-muted transition-colors ${
                            selectedUserId === u.id ? 'bg-primary/10 border-l-2 border-primary' : ''
                          }`}
                        >
                          <p className="font-medium">{u.email}</p>
                          {u.full_name && (
                            <p className="text-sm text-muted-foreground">{u.full_name}</p>
                          )}
                          {u.roles.length > 0 && (
                            <div className="flex gap-1 mt-1">
                              {u.roles.map(r => (
                                <Badge key={r} variant="outline" className="text-xs">{r}</Badge>
                              ))}
                            </div>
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
          
          {/* Invite Admin Dialog */}
          <Dialog open={inviteDialogOpen} onOpenChange={setInviteDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="default" className="bg-purple-600 hover:bg-purple-700">
                <Send className="h-4 w-4 mr-2" />
                Invite Admin
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Crown className="h-5 w-5 text-purple-500" />
                  Invite New Admin
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <p className="text-sm text-muted-foreground">
                  Send an email invitation to a new administrator. They will receive a link to set up their account with full admin privileges.
                </p>
                
                <div className="space-y-2">
                  <Label htmlFor="invite-email">Email Address *</Label>
                  <Input
                    id="invite-email"
                    type="email"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="admin@example.com"
                    onKeyDown={(e) => e.key === 'Enter' && inviteAdmin()}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="invite-name">Full Name (Optional)</Label>
                  <Input
                    id="invite-name"
                    value={inviteFullName}
                    onChange={(e) => setInviteFullName(e.target.value)}
                    placeholder="John Doe"
                  />
                </div>

                <Alert>
                  <Mail className="h-4 w-4" />
                  <AlertDescription>
                    If the user already exists, they will be granted admin privileges. Otherwise, an invitation email will be sent.
                  </AlertDescription>
                </Alert>

                <Button 
                  onClick={inviteAdmin} 
                  disabled={!inviteEmail.trim() || inviting} 
                  className="w-full bg-purple-600 hover:bg-purple-700"
                >
                  {inviting ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Sending Invitation...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Send Invitation
                    </>
                  )}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
        <Card className="cursor-pointer hover:bg-muted/50" onClick={() => setFilterRole('all')}>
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
        <Card className="cursor-pointer hover:bg-muted/50" onClick={() => setFilterRole('admin')}>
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
        <Card className="cursor-pointer hover:bg-muted/50" onClick={() => setFilterRole('merchant')}>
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
        <Card className="cursor-pointer hover:bg-muted/50" onClick={() => setFilterRole('customer')}>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900">
                <Users className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{customerCount}</div>
                <p className="text-sm text-muted-foreground">Customers</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:bg-muted/50" onClick={() => setFilterRole('no-role')}>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-orange-100 dark:bg-orange-900">
                <UserX className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{noRoleCount}</div>
                <p className="text-sm text-muted-foreground">No Role</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:bg-muted/50" onClick={() => setFilterRole('has-store')}>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900">
                <Store className="h-5 w-5 text-emerald-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{withStoreCount}</div>
                <p className="text-sm text-muted-foreground">With Store</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by email or name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={filterRole} onValueChange={setFilterRole}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by role" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Users</SelectItem>
            <SelectItem value="admin">Admins</SelectItem>
            <SelectItem value="merchant">Merchants</SelectItem>
            <SelectItem value="customer">Customers</SelectItem>
            <SelectItem value="no-role">No Role Assigned</SelectItem>
            <SelectItem value="has-store">Has Store</SelectItem>
            <SelectItem value="no-store">No Store</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Users Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Registered Users ({filteredUsers.length})</CardTitle>
          <CardDescription>Complete list of all users from authentication system</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Roles</TableHead>
                <TableHead>Stores</TableHead>
                <TableHead className="text-right">Products</TableHead>
                <TableHead className="text-right">Orders</TableHead>
                <TableHead className="text-right">Revenue</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Activity</TableHead>
                <TableHead className="w-12">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.map((u) => (
                <TableRow key={u.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center overflow-hidden shrink-0">
                        {u.avatar_url ? (
                          <img src={u.avatar_url} alt="" className="w-10 h-10 object-cover" />
                        ) : (
                          <Users className="h-5 w-5 text-muted-foreground" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="font-medium truncate">{u.full_name || 'No name'}</div>
                        <div className="text-xs text-muted-foreground">ID: {u.id.slice(0, 8)}...</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-sm">
                        <Mail className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                        <span className="truncate max-w-[180px]" title={u.email}>{u.email}</span>
                      </div>
                      {u.phone ? (
                        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                          <Phone className="h-3.5 w-3.5 shrink-0" />
                          <span>{u.phone}</span>
                        </div>
                      ) : (
                        <div className="text-xs text-muted-foreground/50 italic">No phone</div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    {u.roles.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {u.roles.map(role => (
                          <div key={role} className="flex items-center gap-0.5">
                            {getRoleBadge(role)}
                            <button
                              onClick={() => removeRole(u.id, role)}
                              className="text-muted-foreground hover:text-destructive p-0.5"
                              title="Remove role"
                            >
                              <XCircle className="h-3 w-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <Badge variant="outline" className="text-muted-foreground text-xs">No role</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    {u.stores.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {u.stores.slice(0, 2).map(store => (
                          <Badge key={store.id} variant="outline" className="text-xs">
                            {store.name}
                          </Badge>
                        ))}
                        {u.stores.length > 2 && (
                          <Badge variant="secondary" className="text-xs">
                            +{u.stores.length - 2}
                          </Badge>
                        )}
                      </div>
                    ) : (
                      <span className="text-muted-foreground text-xs">-</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right font-medium">{u.products_count}</TableCell>
                  <TableCell className="text-right font-medium">{u.orders_count}</TableCell>
                  <TableCell className="text-right">
                    <span className="font-semibold text-emerald-600">${u.total_revenue.toLocaleString()}</span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {u.email_confirmed_at ? (
                        <Badge variant="outline" className="text-xs text-emerald-600 border-emerald-200 bg-emerald-50">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Verified
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-xs text-amber-600 border-amber-200 bg-amber-50">
                          <XCircle className="h-3 w-3 mr-1" />
                          Unverified
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="text-xs text-muted-foreground">
                        {u.last_sign_in_at 
                          ? formatDistanceToNow(new Date(u.last_sign_in_at), { addSuffix: true })
                          : 'Never signed in'}
                      </div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground/70">
                        <Calendar className="h-3 w-3" />
                        {format(new Date(u.created_at), 'MMM d, yyyy')}
                      </div>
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
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => {
                          setSelectedUserDetail(u);
                          setDetailDialogOpen(true);
                        }}>
                          <Eye className="h-4 w-4 mr-2" />
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => window.open(`mailto:${u.email}`)}>
                          <Mail className="h-4 w-4 mr-2" />
                          Send Email
                        </DropdownMenuItem>
                        {u.phone && (
                          <DropdownMenuItem onClick={() => window.open(`tel:${u.phone}`)}>
                            <Phone className="h-4 w-4 mr-2" />
                            Call
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        {u.roles.includes('admin') && u.id !== user?.id && (
                          <DropdownMenuItem
                            onClick={() => handleRemoveAdminRole(u.id, u.email)}
                            className="text-destructive focus:text-destructive"
                          >
                            <UserMinus className="h-4 w-4 mr-2" />
                            Remove Admin Role
                          </DropdownMenuItem>
                        )}
                        {u.id === user?.id && u.roles.includes('admin') && (
                          <DropdownMenuItem disabled className="text-muted-foreground">
                            <Shield className="h-4 w-4 mr-2" />
                            Your Account
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
              {filteredUsers.length === 0 && (
                <TableRow>
                  <TableCell colSpan={9} className="text-center text-muted-foreground py-8">
                    No users found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* User Detail Dialog */}
      <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>User Details</DialogTitle>
          </DialogHeader>
          {selectedUserDetail && (
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center overflow-hidden">
                  {selectedUserDetail.avatar_url ? (
                    <img src={selectedUserDetail.avatar_url} alt="" className="w-16 h-16 object-cover" />
                  ) : (
                    <Users className="h-8 w-8 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold">{selectedUserDetail.full_name || 'No name'}</h3>
                  <div className="space-y-1 mt-2">
                    <div className="flex items-center gap-2 text-sm">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      {selectedUserDetail.email}
                      {selectedUserDetail.email_confirmed_at && (
                        <CheckCircle className="h-3 w-3 text-green-500" />
                      )}
                    </div>
                    {selectedUserDetail.phone && (
                      <div className="flex items-center gap-2 text-sm">
                        <Phone className="h-4 w-4 text-muted-foreground" />
                        {selectedUserDetail.phone}
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      Registered {format(new Date(selectedUserDetail.created_at), 'MMMM d, yyyy')}
                    </div>
                    {selectedUserDetail.last_sign_in_at && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        Last active {formatDistanceToNow(new Date(selectedUserDetail.last_sign_in_at), { addSuffix: true })}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium">Roles</Label>
                <div className="flex gap-2 mt-2">
                  {selectedUserDetail.roles.length > 0 ? (
                    selectedUserDetail.roles.map(role => getRoleBadge(role))
                  ) : (
                    <Badge variant="outline">No roles assigned</Badge>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold">{selectedUserDetail.stores_count}</div>
                    <p className="text-sm text-muted-foreground">Stores</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold">{selectedUserDetail.products_count}</div>
                    <p className="text-sm text-muted-foreground">Products</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold">{selectedUserDetail.orders_count}</div>
                    <p className="text-sm text-muted-foreground">Orders</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold">${selectedUserDetail.total_revenue.toLocaleString()}</div>
                    <p className="text-sm text-muted-foreground">Revenue</p>
                  </CardContent>
                </Card>
              </div>

              {selectedUserDetail.stores.length > 0 && (
                <div>
                  <Label className="text-sm font-medium">Owned Stores</Label>
                  <div className="mt-2 space-y-2">
                    {selectedUserDetail.stores.map(store => (
                      <div key={store.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <div className="font-medium">{store.name}</div>
                          <div className="text-sm text-muted-foreground">/{store.slug}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={store.is_active ? 'default' : 'secondary'}>
                            {store.is_active ? 'Active' : 'Inactive'}
                          </Badge>
                          <Badge variant="outline">{store.subscription_plan}</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Admin Role Confirmation */}
      <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Remove Admin Role
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove admin privileges from <strong>{userToDelete?.email}</strong>? 
              They will no longer have access to the admin panel.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmDeleteRole}
              disabled={deleting}
              className="bg-destructive hover:bg-destructive/90"
            >
              {deleting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Removing...
                </>
              ) : (
                'Remove Admin Role'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
