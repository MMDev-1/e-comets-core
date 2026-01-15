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
import { useToast } from '@/hooks/use-toast';
import { Loader2, Shield, UserPlus, Trash2, Search, AlertTriangle, Crown, Users, Store } from 'lucide-react';
import { format } from 'date-fns';

interface UserRole {
  id: string;
  user_id: string;
  role: 'admin' | 'merchant' | 'customer';
  created_at: string;
  profile?: {
    email: string;
    full_name: string | null;
    phone: string | null;
  };
}

interface Profile {
  id: string;
  user_id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  created_at: string;
}

export function SuperAdminPanel() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [userRoles, setUserRoles] = useState<UserRole[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [selectedRole, setSelectedRole] = useState<'admin' | 'merchant' | 'customer'>('merchant');
  const [searchEmail, setSearchEmail] = useState('');
  const [foundUsers, setFoundUsers] = useState<Profile[]>([]);
  const [searching, setSearching] = useState(false);
  const [adding, setAdding] = useState(false);
  const [userExistingRoles, setUserExistingRoles] = useState<string[]>([]);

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
    const { data: rolesData } = await supabase
      .from('user_roles')
      .select('*')
      .order('created_at', { ascending: false });

    if (rolesData) {
      const enrichedRoles = await Promise.all(
        rolesData.map(async (role) => {
          const { data: profileData } = await supabase
            .from('profiles')
            .select('email, full_name, phone')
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
    
    // Fetch existing roles for this user
    const { data: roles } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', userId);
    
    setUserExistingRoles(roles?.map(r => r.role) || []);
  }

  function canAssignRole(role: string): { allowed: boolean; reason?: string } {
    // Admin cannot be combined with merchant or customer
    if (role === 'admin') {
      if (userExistingRoles.includes('merchant')) {
        return { allowed: false, reason: 'Cannot assign admin role to a merchant. Remove merchant role first.' };
      }
      if (userExistingRoles.includes('customer')) {
        return { allowed: false, reason: 'Cannot assign admin role to a customer. Remove customer role first.' };
      }
    }
    
    // Merchant cannot be combined with customer or admin
    if (role === 'merchant') {
      if (userExistingRoles.includes('admin')) {
        return { allowed: false, reason: 'Admins cannot become merchants. They must remain platform administrators.' };
      }
      if (userExistingRoles.includes('customer')) {
        return { allowed: false, reason: 'Customers cannot become merchants with the same account.' };
      }
    }
    
    // Customer cannot be combined with merchant or admin
    if (role === 'customer') {
      if (userExistingRoles.includes('admin')) {
        return { allowed: false, reason: 'Admins cannot become customers.' };
      }
      if (userExistingRoles.includes('merchant')) {
        return { allowed: false, reason: 'Merchants cannot become customers with the same account.' };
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

    // Check if role already exists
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

    // If removing merchant role, check if they have a store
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
        return <Badge variant="secondary"><Crown className="h-3 w-3 mr-1" />Admin</Badge>;
      case 'merchant':
        return <Badge variant="secondary"><Store className="h-3 w-3 mr-1" />Merchant</Badge>;
      case 'customer':
        return <Badge variant="secondary"><Users className="h-3 w-3 mr-1" />Customer</Badge>;
      default:
        return <Badge variant="outline">{role}</Badge>;
    }
  };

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
        <p className="text-muted-foreground">You don't have admin permissions to view this page.</p>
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
            User Roles Management
          </h2>
          <p className="text-muted-foreground">Manage user roles and permissions</p>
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
                        <Crown className="h-4 w-4 text-muted-foreground" />
                        Admin (Platform Manager)
                      </div>
                    </SelectItem>
                    <SelectItem value="merchant">
                      <div className="flex items-center gap-2">
                        <Store className="h-4 w-4 text-muted-foreground" />
                        Merchant (Store Owner)
                      </div>
                    </SelectItem>
                    <SelectItem value="customer">
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-muted-foreground" />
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

              {selectedRole === 'admin' && roleValidation.allowed && (
                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>Warning</AlertTitle>
                  <AlertDescription>
                    Admin users cannot own stores. They have full access to platform management only.
                  </AlertDescription>
                </Alert>
              )}

              <div className="bg-muted/50 p-3 rounded-lg text-sm space-y-1">
                <p className="font-medium">Role Rules:</p>
                <ul className="text-muted-foreground text-xs list-disc pl-4 space-y-1">
                  <li>Admin: Platform management only, cannot own stores</li>
                  <li>Merchant: Can own and manage stores</li>
                  <li>Customer: Can shop at stores</li>
                  <li>One account = One role type (no mixing)</li>
                </ul>
              </div>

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
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-muted">
                <Crown className="h-5 w-5 text-muted-foreground" />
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
              <div className="p-2 rounded-lg bg-muted">
                <Store className="h-5 w-5 text-muted-foreground" />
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
              <div className="p-2 rounded-lg bg-muted">
                <Shield className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <div className="text-2xl font-bold">{userRoles.length}</div>
                <p className="text-sm text-muted-foreground">Total Roles</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Roles Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>User Roles</CardTitle>
              <CardDescription>All assigned user roles in the system</CardDescription>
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
                <TableHead>Contact</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Assigned</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRoles.map((role) => (
                <TableRow key={role.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{role.profile?.full_name || 'No name'}</p>
                      <p className="text-xs text-muted-foreground font-mono">{role.user_id.slice(0, 8)}...</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-0.5">
                      <p className="text-sm">{role.profile?.email || 'No email'}</p>
                      {role.profile?.phone && (
                        <p className="text-xs text-muted-foreground">{role.profile.phone}</p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>{getRoleBadge(role.role)}</TableCell>
                  <TableCell>{format(new Date(role.created_at), 'MMM d, yyyy')}</TableCell>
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
              {filteredRoles.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    No roles found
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
