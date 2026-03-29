// Admin Users Panel - User & Merchant Management
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Search, MoreHorizontal, Users, UserCheck, Shield, Mail, Phone, Trash2,
  Loader2, Store, CreditCard, ShoppingBag
} from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { isLaravelAuthEnabled, laravelApiJson } from '@/lib/laravelApi';

interface UserData {
  id: string;
  email: string;
  full_name?: string;
  phone?: string | null;
  avatar_url?: string;
  created_at: string;
  role?: string;
  store_count?: number;
  order_count?: number;
  total_spent?: number;
}

export function AdminUsersPanel() {
  const { toast } = useToast();
  const [users, setUsers] = useState<UserData[]>([]);
  const [merchants, setMerchants] = useState<UserData[]>([]);
  const [admins, setAdmins] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<UserData | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  async function fetchUsers() {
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

        const enrichedUsers = res.data.map((u) => {
          const roles = Array.isArray(u.roles) ? u.roles : [];
          const role = roles.includes('admin')
            ? 'admin'
            : roles.includes('merchant')
              ? 'merchant'
              : roles[0];
          return {
            id: u.id,
            email: u.email,
            full_name: u.name,
            created_at: u.created_at ?? '',
            role,
            store_count: roles.includes('merchant') ? 1 : 0,
            order_count: 0,
            total_spent: 0,
          };
        });

        setUsers(enrichedUsers);
        setMerchants(enrichedUsers.filter((u) => u.role === 'merchant'));
        setAdmins(enrichedUsers.filter((u) => u.role === 'admin'));
        return;
      }

      // Fetch all users via edge function
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        toast({ variant: 'destructive', title: 'Not authenticated' });
        setLoading(false);
        return;
      }

      const { data, error } = await supabase.functions.invoke('get-all-users', {
        headers: { Authorization: `Bearer ${sessionData.session.access_token}` },
      });

      if (error) throw error;

      const allUsers = data?.users || [];

      // Fetch roles
      const { data: roles } = await supabase.from('user_roles').select('*');

      // Enrich users with roles
      const enrichedUsers = allUsers.map((user: any) => ({
        ...user,
        role: roles?.find(r => r.user_id === user.id)?.role,
      }));

      setUsers(enrichedUsers);
      setMerchants(enrichedUsers.filter((u: UserData) => u.store_count && u.store_count > 0));
      setAdmins(enrichedUsers.filter((u: UserData) => u.role === 'admin'));
    } catch (error) {
      console.error('Error fetching users:', error);
      toast({ variant: 'destructive', title: 'Error loading users' });
    } finally {
      setLoading(false);
    }
  }

  async function confirmDeleteUser() {
    if (!userToDelete) return;
    if (isLaravelAuthEnabled()) {
      toast({
        variant: 'destructive',
        title: 'Not available',
        description: 'User deletion is not wired to the Laravel API in this UI yet.',
      });
      setDeleteConfirmOpen(false);
      setUserToDelete(null);
      return;
    }
    setDeleting(true);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        toast({ variant: 'destructive', title: 'Not authenticated' });
        setDeleting(false);
        return;
      }

      const { error } = await supabase.functions.invoke('delete-user', {
        headers: { Authorization: `Bearer ${sessionData.session.access_token}` },
        body: { userId: userToDelete.id },
      });

      if (error) {
        throw error;
      }

      toast({ title: 'User deleted', description: `${userToDelete.email} was removed` });
      fetchUsers();
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Delete failed', description: error?.message || 'Unable to delete user' });
    } finally {
      setDeleting(false);
      setDeleteConfirmOpen(false);
      setUserToDelete(null);
    }
  }

  async function grantAdminRole(userId: string) {
    if (isLaravelAuthEnabled()) {
      toast({
        variant: 'destructive',
        title: 'Not available',
        description: 'Grant admin role from the Laravel admin API or Next admin UI for now.',
      });
      return;
    }
    const { error } = await supabase.from('user_roles').insert({
      user_id: userId,
      role: 'admin',
    });

    if (error) {
      toast({ variant: 'destructive', title: 'Failed to grant admin role' });
    } else {
      toast({ title: 'Admin role granted' });
      fetchUsers();
    }
  }

  async function revokeAdminRole(userId: string) {
    if (isLaravelAuthEnabled()) {
      toast({
        variant: 'destructive',
        title: 'Not available',
        description: 'Revoke admin role from the Laravel admin API or Next admin UI for now.',
      });
      return;
    }
    const { error } = await supabase
      .from('user_roles')
      .delete()
      .eq('user_id', userId)
      .eq('role', 'admin');

    if (error) {
      toast({ variant: 'destructive', title: 'Failed to revoke admin role' });
    } else {
      toast({ title: 'Admin role revoked' });
      fetchUsers();
    }
  }

  const filteredUsers = (activeTab === 'all' ? users : activeTab === 'merchants' ? merchants : admins)
    .filter(user => 
      user.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.full_name?.toLowerCase().includes(searchQuery.toLowerCase())
    );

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
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{users.length}</p>
                <p className="text-xs text-muted-foreground">Total Users</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-purple-100 dark:bg-purple-900/20 flex items-center justify-center">
                <UserCheck className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{merchants.length}</p>
                <p className="text-xs text-muted-foreground">Merchants</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-amber-100 dark:bg-amber-900/20 flex items-center justify-center">
                <Shield className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{admins.length}</p>
                <p className="text-xs text-muted-foreground">Admins</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs & Search */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <TabsList>
            <TabsTrigger value="all">All Users ({users.length})</TabsTrigger>
            <TabsTrigger value="merchants">Merchants ({merchants.length})</TabsTrigger>
            <TabsTrigger value="admins">Admins ({admins.length})</TabsTrigger>
          </TabsList>
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        <TabsContent value={activeTab} className="mt-4">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead className="text-center">Stores</TableHead>
                    <TableHead className="text-center">Orders</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead className="w-10"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-full bg-muted flex items-center justify-center text-sm font-medium">
                            {user.full_name?.charAt(0) || user.email?.charAt(0)?.toUpperCase() || '?'}
                          </div>
                          <div>
                            <p className="font-medium">{user.full_name || 'No name'}</p>
                            <a href={`mailto:${user.email}`} className="text-xs text-muted-foreground hover:text-primary">
                              {user.email}
                            </a>
                            {user.phone && (
                              <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                                <Phone className="h-3 w-3" />
                                <span>{user.phone}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {user.role === 'admin' ? (
                          <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">
                            <Shield className="h-3 w-3 mr-1" />
                            Admin
                          </Badge>
                        ) : user.store_count && user.store_count > 0 ? (
                          <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400">
                            <Store className="h-3 w-3 mr-1" />
                            Merchant
                          </Badge>
                        ) : (
                          <Badge variant="secondary">User</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="outline">{user.store_count || 0}</Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="outline">{user.order_count || 0}</Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {format(new Date(user.created_at), 'MMM d, yyyy')}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>
                              <Mail className="h-4 w-4 mr-2" />
                              Send Email
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            {user.role === 'admin' ? (
                              <DropdownMenuItem 
                                onClick={() => revokeAdminRole(user.id)}
                                className="text-amber-600"
                              >
                                <Shield className="h-4 w-4 mr-2" />
                                Revoke Admin
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem 
                                onClick={() => grantAdminRole(user.id)}
                                className="text-amber-600"
                              >
                                <Shield className="h-4 w-4 mr-2" />
                                Make Admin
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => {
                                setUserToDelete(user);
                                setDeleteConfirmOpen(true);
                              }}
                              className="text-destructive focus:text-destructive"
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete User
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                  {filteredUsers.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                        No users found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete User</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete <strong>{userToDelete?.email}</strong> and remove access.
              Users with stores cannot be deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDeleteUser} disabled={deleting} className="bg-destructive hover:bg-destructive/90">
              {deleting ? 'Deleting...' : 'Delete User'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
