import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useStore } from '@/hooks/useStore';
import { useSubscription } from '@/hooks/useSubscription';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { 
  Loader2, UserPlus, Trash2, Search, ShieldCheck, Lock, Crown, Users, 
  Mail, CheckCircle, AlertTriangle, Shield, Eye, Edit, Settings, Info
} from 'lucide-react';
import { format } from 'date-fns';
import { UpgradePrompt } from './UpgradePrompt';

interface StaffMember {
  id: string;
  user_id: string;
  role: 'admin' | 'merchant' | 'customer';
  created_at: string;
  profile?: {
    email: string;
    full_name: string | null;
  };
}

interface Profile {
  id: string;
  user_id: string;
  email: string;
  full_name: string | null;
}

type StaffPermission = 'full' | 'orders' | 'products' | 'view';

const permissionConfig: Record<StaffPermission, { 
  label: string; 
  description: string; 
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  bg: string;
}> = {
  full: { 
    label: 'Full Access', 
    description: 'Can manage all store settings', 
    icon: Crown,
    color: 'text-purple-500',
    bg: 'bg-purple-500/10'
  },
  orders: { 
    label: 'Orders Manager', 
    description: 'Can view and manage orders only', 
    icon: ShieldCheck,
    color: 'text-blue-500',
    bg: 'bg-blue-500/10'
  },
  products: { 
    label: 'Product Manager', 
    description: 'Can manage products and inventory', 
    icon: Edit,
    color: 'text-green-500',
    bg: 'bg-green-500/10'
  },
  view: { 
    label: 'View Only', 
    description: 'Can view but not modify data', 
    icon: Eye,
    color: 'text-gray-500',
    bg: 'bg-gray-500/10'
  },
};

export function MerchantStaffAccess() {
  const { store } = useStore();
  const subscription = useSubscription(store);
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [staffMembers, setStaffMembers] = useState<StaffMember[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [searchEmail, setSearchEmail] = useState('');
  const [foundUsers, setFoundUsers] = useState<Profile[]>([]);
  const [searching, setSearching] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [selectedPermission, setSelectedPermission] = useState<StaffPermission>('full');
  const [adding, setAdding] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const canAccessStaff = subscription.canAccessFeature('staffAccess');

  useEffect(() => {
    if (store && canAccessStaff) fetchStaffMembers();
    else setLoading(false);
  }, [store, canAccessStaff]);

  async function fetchStaffMembers() {
    if (!store) return;
    setLoading(true);
    
    const { data: rolesData } = await supabase
      .from('user_roles')
      .select('*')
      .eq('role', 'merchant');

    if (rolesData && rolesData.length > 0) {
      const enrichedRoles = await Promise.all(
        rolesData.map(async (role) => {
          const { data: profileData } = await supabase
            .from('profiles')
            .select('email, full_name')
            .eq('user_id', role.user_id)
            .maybeSingle();
          return { ...role, profile: profileData };
        })
      );
      setStaffMembers(enrichedRoles.filter(r => r.role === 'merchant'));
    } else {
      setStaffMembers([]);
    }
    
    setLoading(false);
  }

  async function searchUsers() {
    if (!searchEmail.trim()) return;
    
    setSearching(true);
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .ilike('email', `%${searchEmail}%`)
      .limit(10);

    setFoundUsers(data || []);
    setSearching(false);
  }

  async function addStaffMember() {
    if (!selectedUserId || !store) {
      toast({ title: 'Error', description: 'Please select a user', variant: 'destructive' });
      return;
    }

    setAdding(true);

    const { data: existingRole } = await supabase
      .from('user_roles')
      .select('id')
      .eq('user_id', selectedUserId)
      .eq('role', 'merchant')
      .maybeSingle();

    if (existingRole) {
      toast({ title: 'Error', description: 'User already has staff access', variant: 'destructive' });
      setAdding(false);
      return;
    }

    const { error: roleError } = await supabase
      .from('user_roles')
      .insert({ user_id: selectedUserId, role: 'merchant' });

    if (roleError) {
      toast({ title: 'Error', description: 'Failed to add staff member', variant: 'destructive' });
      setAdding(false);
      return;
    }

    toast({ title: 'Staff member added successfully!' });
    setDialogOpen(false);
    setSelectedUserId('');
    setSearchEmail('');
    setFoundUsers([]);
    fetchStaffMembers();
    setAdding(false);
  }

  async function removeStaffMember() {
    if (!deleteId) return;
    
    const { error } = await supabase
      .from('user_roles')
      .delete()
      .eq('id', deleteId);

    if (error) {
      toast({ title: 'Error', description: 'Failed to remove staff member', variant: 'destructive' });
    } else {
      toast({ title: 'Staff member removed' });
      fetchStaffMembers();
    }
    setDeleteId(null);
  }

  // Upgrade prompt for non-eligible plans
  if (!canAccessStaff) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Staff Access</h2>
          <p className="text-muted-foreground">Invite team members to help manage your store</p>
        </div>

        {/* Feature Preview */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Object.entries(permissionConfig).map(([key, config]) => {
            const Icon = config.icon;
            return (
              <Card key={key} className="bg-muted/30 border-0">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className={`h-12 w-12 rounded-xl ${config.bg} flex items-center justify-center`}>
                      <Icon className={`h-6 w-6 ${config.color}`} />
                    </div>
                    <div>
                      <p className="font-semibold">{config.label}</p>
                      <p className="text-xs text-muted-foreground">{config.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Locked Card */}
        <Card className="border-2 border-dashed relative overflow-hidden">
          <div className="absolute inset-0 bg-background/80 backdrop-blur-sm z-10 flex items-center justify-center">
            <div className="text-center p-6">
              <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                <Lock className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Unlock Team Management</h3>
              <p className="text-muted-foreground text-sm mb-4 max-w-sm">
                Upgrade to Grow plan to invite team members and manage permissions
              </p>
            </div>
          </div>
          <CardContent className="py-16 opacity-50">
            <div className="max-w-md mx-auto space-y-4">
              <div className="flex gap-2">
                <Input placeholder="Search by email..." disabled />
                <Button disabled>Search</Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <UpgradePrompt feature="Staff Access" currentPlan={subscription.plan} />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Staff Access</h2>
          <p className="text-muted-foreground">Manage team members with dashboard access</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <UserPlus className="h-4 w-4 mr-2" />
              Invite Member
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Invite Team Member</DialogTitle>
              <DialogDescription>Search for a user by email to add them to your team</DialogDescription>
            </DialogHeader>
            <div className="space-y-6 pt-4">
              {/* Search */}
              <div className="space-y-2">
                <Label>Search User by Email</Label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      value={searchEmail}
                      onChange={(e) => setSearchEmail(e.target.value)}
                      placeholder="Enter email address..."
                      onKeyDown={(e) => e.key === 'Enter' && searchUsers()}
                      className="pl-9 h-11"
                    />
                  </div>
                  <Button onClick={searchUsers} disabled={searching} className="h-11">
                    {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                  </Button>
                </div>
              </div>

              {/* Search Results */}
              {foundUsers.length > 0 && (
                <div className="space-y-2">
                  <Label>Select User</Label>
                  <div className="border rounded-lg max-h-48 overflow-y-auto">
                    {foundUsers.map((profile) => (
                      <button
                        key={profile.user_id}
                        onClick={() => setSelectedUserId(profile.user_id)}
                        className={`w-full p-3 text-left hover:bg-muted transition-colors flex items-center gap-3 ${
                          selectedUserId === profile.user_id ? 'bg-primary/10 border-l-2 border-primary' : ''
                        }`}
                      >
                        <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center shrink-0">
                          <Users className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{profile.email}</p>
                          {profile.full_name && (
                            <p className="text-sm text-muted-foreground truncate">{profile.full_name}</p>
                          )}
                        </div>
                        {selectedUserId === profile.user_id && (
                          <CheckCircle className="h-5 w-5 text-primary shrink-0" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Permission Selection */}
              {selectedUserId && (
                <div className="space-y-2">
                  <Label>Permission Level</Label>
                  <Select value={selectedPermission} onValueChange={(v) => setSelectedPermission(v as StaffPermission)}>
                    <SelectTrigger className="h-11">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(permissionConfig).map(([key, config]) => {
                        const Icon = config.icon;
                        return (
                          <SelectItem key={key} value={key}>
                            <div className="flex items-center gap-3">
                              <div className={`h-8 w-8 rounded-lg ${config.bg} flex items-center justify-center`}>
                                <Icon className={`h-4 w-4 ${config.color}`} />
                              </div>
                              <div>
                                <p className="font-medium">{config.label}</p>
                                <p className="text-xs text-muted-foreground">{config.description}</p>
                              </div>
                            </div>
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <Separator />

              {/* Info */}
              <div className="flex items-start gap-3 p-3 bg-primary/5 border border-primary/20 rounded-lg">
                <Info className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium text-primary">Staff Permissions</p>
                  <p className="text-muted-foreground mt-0.5">
                    Team members will receive an email invitation and can access the dashboard with the assigned permissions.
                  </p>
                </div>
              </div>

              <Button onClick={addStaffMember} disabled={!selectedUserId || adding} className="w-full h-11">
                {adding && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Send Invitation
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-muted/30 border-0">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center">
                <Users className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <p className="text-3xl font-bold">{staffMembers.length}</p>
                <p className="text-sm text-muted-foreground">Team Members</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-muted/30 border-0">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center">
                <Crown className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <p className="text-3xl font-bold">{staffMembers.filter(m => m.role === 'merchant').length}</p>
                <p className="text-sm text-muted-foreground">Full Access</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-muted/30 border-0">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center">
                <Shield className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <p className="text-3xl font-bold">Active</p>
                <p className="text-sm text-muted-foreground">Security Status</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-muted/30 border-0">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center">
                <CheckCircle className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <p className="text-3xl font-bold">Enabled</p>
                <p className="text-sm text-muted-foreground">Team Feature</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Team Members List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg">Team Members</CardTitle>
              <CardDescription>Users with access to your store dashboard</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {staffMembers.length === 0 ? (
            <div className="text-center py-12">
              <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                <Users className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="font-semibold mb-2">No Team Members Yet</h3>
              <p className="text-muted-foreground text-sm mb-4">
                Invite team members to help manage your store
              </p>
              <Button onClick={() => setDialogOpen(true)}>
                <UserPlus className="h-4 w-4 mr-2" />
                Invite First Member
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {staffMembers.map((member) => (
                <div 
                  key={member.id} 
                  className="group flex items-center gap-4 p-4 rounded-xl border bg-background hover:border-primary/30 transition-all"
                >
                  <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <Users className="h-6 w-6 text-primary" />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">{member.profile?.email || 'Unknown'}</p>
                    {member.profile?.full_name && (
                      <p className="text-sm text-muted-foreground truncate">{member.profile.full_name}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <div className="hidden sm:block">
                      <Badge className="bg-purple-500/10 text-purple-500 hover:bg-purple-500/20">
                        <Crown className="h-3 w-3 mr-1" />
                        Full Access
                      </Badge>
                    </div>
                    <span className="text-sm text-muted-foreground hidden md:block">
                      Added {format(new Date(member.created_at), 'MMM d, yyyy')}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setDeleteId(member.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Security Info */}
      {staffMembers.length > 0 && (
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="py-4">
            <div className="flex items-start gap-3">
              <Shield className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-primary">Security Note</p>
                <p className="text-muted-foreground mt-1">
                  All team members have full access to your store dashboard. You can revoke access at any time by removing them from this list.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove team member?</AlertDialogTitle>
            <AlertDialogDescription>
              This will revoke their access to the store dashboard. They can be re-added later.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={removeStaffMember} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}