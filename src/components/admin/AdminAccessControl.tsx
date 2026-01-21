import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { 
  Loader2, Shield, UserPlus, Trash2, Search, Eye, Edit, 
  Crown, Store, Users, Lock, Unlock, Key
} from 'lucide-react';
import { format } from 'date-fns';

interface UserAccess {
  id: string;
  user_id: string;
  store_id: string;
  access_level: string;
  created_at: string;
  user_email?: string;
  user_name?: string;
  store_name?: string;
}

interface StoreInfo {
  id: string;
  name: string;
  slug: string;
}

interface UserInfo {
  user_id: string;
  email: string;
  full_name: string | null;
}

export function AdminAccessControl() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [accessList, setAccessList] = useState<UserAccess[]>([]);
  const [stores, setStores] = useState<StoreInfo[]>([]);
  const [users, setUsers] = useState<UserInfo[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [adding, setAdding] = useState(false);

  // Form state
  const [selectedUser, setSelectedUser] = useState('');
  const [selectedStores, setSelectedStores] = useState<string[]>([]);
  const [accessLevel, setAccessLevel] = useState<'view' | 'edit' | 'admin'>('view');
  const [userSearch, setUserSearch] = useState('');
  const [foundUsers, setFoundUsers] = useState<UserInfo[]>([]);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);

    // Fetch all stores
    const { data: storesData } = await supabase
      .from('stores')
      .select('id, name, slug')
      .order('name');

    if (storesData) {
      setStores(storesData);
    }

    // Fetch all access grants
    const { data: accessData } = await supabase
      .from('user_store_access')
      .select('*')
      .order('created_at', { ascending: false });

    if (accessData && storesData) {
      // Enrich with user and store info
      const enrichedAccess = await Promise.all(
        accessData.map(async (access) => {
          const { data: profile } = await supabase
            .from('profiles')
            .select('email, full_name')
            .eq('user_id', access.user_id)
            .maybeSingle();

          return {
            ...access,
            user_email: profile?.email || 'Unknown',
            user_name: profile?.full_name || null,
            store_name: storesData.find(s => s.id === access.store_id)?.name || 'Unknown Store'
          };
        })
      );
      setAccessList(enrichedAccess);
    }

    setLoading(false);
  }

  async function searchUsers() {
    if (!userSearch.trim()) return;

    const { data } = await supabase
      .from('profiles')
      .select('user_id, email, full_name')
      .ilike('email', `%${userSearch}%`)
      .limit(10);

    setFoundUsers(data || []);
  }

  async function grantAccess() {
    if (!selectedUser || selectedStores.length === 0) {
      toast({ title: 'Error', description: 'Please select a user and at least one store', variant: 'destructive' });
      return;
    }

    setAdding(true);

    let updatedCount = 0;
    let createdCount = 0;
    let errorCount = 0;

    for (const storeId of selectedStores) {
      // Check if access already exists
      const { data: existing } = await supabase
        .from('user_store_access')
        .select('id')
        .eq('user_id', selectedUser)
        .eq('store_id', storeId)
        .maybeSingle();

      if (existing) {
        // Update existing access
        const { error } = await supabase
          .from('user_store_access')
          .update({ access_level: accessLevel, updated_at: new Date().toISOString() })
          .eq('id', existing.id);

        if (error) {
          errorCount++;
        } else {
          updatedCount++;
        }
      } else {
        // Create new access
        const { error } = await supabase
          .from('user_store_access')
          .insert({ 
            user_id: selectedUser, 
            store_id: storeId, 
            access_level: accessLevel 
          });

        if (error) {
          errorCount++;
        } else {
          createdCount++;
        }
      }
    }

    if (errorCount > 0) {
      toast({ title: 'Partial success', description: `${createdCount} created, ${updatedCount} updated, ${errorCount} failed`, variant: 'destructive' });
    } else {
      toast({ title: 'Access granted!', description: `${createdCount} created, ${updatedCount} updated` });
    }

    setDialogOpen(false);
    setSelectedUser('');
    setSelectedStores([]);
    setAccessLevel('view');
    setUserSearch('');
    setFoundUsers([]);
    fetchData();
    setAdding(false);
  }

  async function revokeAccess(accessId: string) {
    const { error } = await supabase
      .from('user_store_access')
      .delete()
      .eq('id', accessId);

    if (error) {
      toast({ title: 'Error', description: 'Failed to revoke access', variant: 'destructive' });
    } else {
      toast({ title: 'Access revoked' });
      fetchData();
    }
  }

  async function updateAccessLevel(accessId: string, newLevel: 'view' | 'edit' | 'admin') {
    const { error } = await supabase
      .from('user_store_access')
      .update({ access_level: newLevel, updated_at: new Date().toISOString() })
      .eq('id', accessId);

    if (error) {
      toast({ title: 'Error', description: 'Failed to update access level', variant: 'destructive' });
    } else {
      toast({ title: 'Access level updated' });
      fetchData();
    }
  }

  const getAccessBadge = (level: string) => {
    switch (level) {
      case 'admin':
        return <Badge className="bg-purple-500 hover:bg-purple-600"><Crown className="h-3 w-3 mr-1" />Admin</Badge>;
      case 'edit':
        return <Badge className="bg-blue-500 hover:bg-blue-600"><Edit className="h-3 w-3 mr-1" />Edit</Badge>;
      case 'view':
        return <Badge variant="secondary"><Eye className="h-3 w-3 mr-1" />View Only</Badge>;
      default:
        return <Badge variant="outline">{level}</Badge>;
    }
  };

  const filteredAccess = accessList.filter(access =>
    access.user_email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    access.user_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    access.store_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Group by store for better visualization
  const accessByStore = stores.map(store => ({
    store,
    accesses: accessList.filter(a => a.store_id === store.id)
  })).filter(group => group.accesses.length > 0);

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
            <Key className="h-6 w-6 text-muted-foreground" />
            User Access Control
          </h2>
          <p className="text-muted-foreground">Control which users can access which stores and their data</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <UserPlus className="h-4 w-4 mr-2" />
              Grant Access
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Grant Store Access</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Search User by Email</Label>
                <div className="flex gap-2">
                  <Input
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Enter email..."
                    onKeyDown={(e) => e.key === 'Enter' && searchUsers()}
                  />
                  <Button onClick={searchUsers}>
                    <Search className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {foundUsers.length > 0 && (
                <div className="space-y-2">
                  <Label>Select User</Label>
                  <div className="border rounded-lg max-h-32 overflow-y-auto">
                    {foundUsers.map((u) => (
                      <button
                        key={u.user_id}
                        onClick={() => setSelectedUser(u.user_id)}
                        className={`w-full p-3 text-left hover:bg-muted transition-colors ${
                          selectedUser === u.user_id ? 'bg-primary/10 border-l-2 border-primary' : ''
                        }`}
                      >
                        <p className="font-medium">{u.email}</p>
                        {u.full_name && <p className="text-sm text-muted-foreground">{u.full_name}</p>}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label>Select Stores</Label>
                <div className="border rounded-lg max-h-48 overflow-y-auto">
                  {stores.map(store => {
                    const isSelected = selectedStores.includes(store.id);
                    return (
                      <button
                        key={store.id}
                        type="button"
                        onClick={() => {
                          if (isSelected) {
                            setSelectedStores(selectedStores.filter(id => id !== store.id));
                          } else {
                            setSelectedStores([...selectedStores, store.id]);
                          }
                        }}
                        className={`w-full p-3 text-left hover:bg-muted transition-colors flex items-center gap-2 ${
                          isSelected ? 'bg-primary/10 border-l-2 border-primary' : ''
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          readOnly
                          className="h-4 w-4 rounded border-muted-foreground"
                        />
                        <Store className="h-4 w-4 text-muted-foreground" />
                        <span>{store.name}</span>
                      </button>
                    );
                  })}
                </div>
                {selectedStores.length > 0 && (
                  <p className="text-xs text-muted-foreground">{selectedStores.length} store(s) selected</p>
                )}
              </div>

              <div className="space-y-2">
                <Label>Access Level</Label>
                <Select value={accessLevel} onValueChange={(v) => setAccessLevel(v as any)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="view">
                      <div className="flex items-center gap-2">
                        <Eye className="h-4 w-4" />
                        View Only - Can see store data
                      </div>
                    </SelectItem>
                    <SelectItem value="edit">
                      <div className="flex items-center gap-2">
                        <Edit className="h-4 w-4" />
                        Edit - Can modify products, orders
                      </div>
                    </SelectItem>
                    <SelectItem value="admin">
                      <div className="flex items-center gap-2">
                        <Crown className="h-4 w-4" />
                        Admin - Full store management
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="bg-muted/50 p-3 rounded-lg text-sm space-y-1">
                <p className="font-medium">Access Levels:</p>
                <ul className="text-muted-foreground text-xs list-disc pl-4 space-y-1">
                  <li><strong>View:</strong> Read-only access to store dashboard and data</li>
                  <li><strong>Edit:</strong> Can manage products, orders, and customers</li>
                  <li><strong>Admin:</strong> Full access including settings and billing</li>
                </ul>
              </div>

              <Button 
                onClick={grantAccess} 
                disabled={!selectedUser || selectedStores.length === 0 || adding} 
                className="w-full"
              >
                {adding && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Grant Access to {selectedStores.length} Store(s)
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
                <Users className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <div className="text-2xl font-bold">{accessList.length}</div>
                <p className="text-sm text-muted-foreground">Access Grants</p>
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
                <div className="text-2xl font-bold">{accessByStore.length}</div>
                <p className="text-sm text-muted-foreground">Stores with Shared Access</p>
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
                <div className="text-2xl font-bold">{accessList.filter(a => a.access_level === 'admin').length}</div>
                <p className="text-sm text-muted-foreground">Admin Access</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900">
                <Edit className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{accessList.filter(a => a.access_level === 'edit').length}</div>
                <p className="text-sm text-muted-foreground">Edit Access</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Access Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>All Access Grants</CardTitle>
              <CardDescription>Manage user access to store data</CardDescription>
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
                <TableHead>Store</TableHead>
                <TableHead>Access Level</TableHead>
                <TableHead>Granted</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAccess.map((access) => (
                <TableRow key={access.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{access.user_name || 'No name'}</p>
                      <p className="text-sm text-muted-foreground">{access.user_email}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      <Store className="h-3 w-3 mr-1" />
                      {access.store_name}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Select 
                      value={access.access_level} 
                      onValueChange={(v) => updateAccessLevel(access.id, v as any)}
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="view">View</SelectItem>
                        <SelectItem value="edit">Edit</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm">{format(new Date(access.created_at), 'MMM d, yyyy')}</span>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => revokeAccess(access.id)}
                      title="Revoke Access"
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {filteredAccess.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                    No access grants found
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
