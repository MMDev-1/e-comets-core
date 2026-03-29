import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Mail, Send, Users, Search, RefreshCw } from 'lucide-react';
import { isLaravelAuthEnabled, laravelApiJson } from '@/lib/laravelApi';

interface AdminUser {
  id: string;
  email: string;
  full_name: string | null;
  roles: string[];
}

const EMAIL_TEMPLATES = [
  {
    id: 'maintenance',
    name: 'Maintenance Notice',
    subject: 'Scheduled Maintenance Notice',
    message: `Hello,

We will be performing scheduled maintenance on E-ComETS.

Maintenance window:
- Date: [DATE]
- Time: [TIME]

During this period, the admin portal and storefronts may be intermittently unavailable.

Thank you for your patience,
E-ComETS Team`,
  },
  {
    id: 'security',
    name: 'Security Update',
    subject: 'Important Security Update',
    message: `Hello,

We have rolled out a security update across the platform. No action is required on your side at this time.

If you have any questions, please reply to this message or contact support.

E-ComETS Team`,
  },
  {
    id: 'billing',
    name: 'Billing Reminder',
    subject: 'Billing Status Reminder',
    message: `Hello,

This is a reminder to review your billing status in the E-ComETS admin panel.

If you have questions, please contact support.

E-ComETS Team`,
  },
];

export function AdminCommunicationsPanel() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [selectedUserIds, setSelectedUserIds] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [templateId, setTemplateId] = useState<string>('maintenance');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const template = EMAIL_TEMPLATES.find((t) => t.id === templateId);
    if (template) {
      setSubject(template.subject);
      setMessage(template.message);
    }
  }, [templateId]);

  useEffect(() => {
    fetchUsers();
  }, []);

  async function fetchUsers() {
    setLoading(true);
    try {
      if (isLaravelAuthEnabled()) {
        const res = await laravelApiJson<{
          data: Array<{ id: string; name: string; email: string; roles: string[] }>;
        }>('/api/v1/admin/users?per_page=100');

        const mapped = res.data.map((u) => ({
          id: u.id,
          email: u.email,
          full_name: u.name || null,
          roles: Array.isArray(u.roles) ? u.roles : [],
        }));
        setUsers(mapped);
        return;
      }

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

      const mapped = (data?.users || [])
        .filter((u: any) => !!u.email)
        .map((u: any) => ({
          id: u.id,
          email: u.email,
          full_name: u.full_name || null,
          roles: u.roles || [],
        }));

      setUsers(mapped);
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Failed to load users', description: error?.message });
    } finally {
      setLoading(false);
    }
  }

  const filteredUsers = useMemo(() => {
    const search = searchQuery.toLowerCase();
    return users.filter((u) => {
      const matchesSearch = u.email.toLowerCase().includes(search) || u.full_name?.toLowerCase().includes(search);
      const matchesRole =
        roleFilter === 'all' ||
        (roleFilter === 'no-role' ? u.roles.length === 0 : u.roles.includes(roleFilter));
      return matchesSearch && matchesRole;
    });
  }, [users, searchQuery, roleFilter]);

  const roleCounts = useMemo(() => {
    return {
      admins: users.filter((u) => u.roles.includes('admin')).length,
      merchants: users.filter((u) => u.roles.includes('merchant')).length,
      customers: users.filter((u) => u.roles.includes('customer')).length,
      noRole: users.filter((u) => u.roles.length === 0).length,
    };
  }, [users]);

  function toggleUser(id: string) {
    const next = new Set(selectedUserIds);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setSelectedUserIds(next);
  }

  function toggleSelectAll() {
    if (selectedUserIds.size === filteredUsers.length) {
      setSelectedUserIds(new Set());
    } else {
      setSelectedUserIds(new Set(filteredUsers.map((u) => u.id)));
    }
  }

  function selectByRole(role: string) {
    const roleUsers =
      role === 'no-role'
        ? users.filter((u) => u.roles.length === 0)
        : users.filter((u) => u.roles.includes(role));
    const next = new Set(selectedUserIds);
    roleUsers.forEach((u) => next.add(u.id));
    setSelectedUserIds(next);
  }

  async function sendBroadcast() {
    if (!subject.trim() || !message.trim()) {
      toast({ variant: 'destructive', title: 'Subject and message are required' });
      return;
    }
    if (!isLaravelAuthEnabled() && selectedUserIds.size === 0) {
      toast({ variant: 'destructive', title: 'Select at least one recipient' });
      return;
    }

    setSending(true);
    try {
      if (isLaravelAuthEnabled()) {
        const audience = roleFilter === 'merchants' ? 'merchants' : 'all_users';
        const res = await laravelApiJson<{ data: { queued: number; audience: string } }>(
          '/api/v1/admin/communications/broadcast',
          {
            method: 'POST',
            body: JSON.stringify({
              subject,
              body: message,
              audience,
            }),
          },
        );
        toast({
          title: 'Broadcast queued',
          description: `Queued ${res.data.queued} emails (${res.data.audience}).`,
        });
        setSelectedUserIds(new Set());
        return;
      }

      const recipients = users
        .filter((u) => selectedUserIds.has(u.id))
        .map((u) => u.email)
        .filter(Boolean);

      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        toast({ variant: 'destructive', title: 'Not authenticated' });
        setSending(false);
        return;
      }

      const { error } = await supabase.functions.invoke('send-admin-broadcast', {
        headers: { Authorization: `Bearer ${sessionData.session.access_token}` },
        body: { subject, message, recipients },
      });

      if (error) throw error;

      toast({ title: 'Broadcast sent', description: `Sent to ${recipients.length} recipients` });
      setSelectedUserIds(new Set());
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Failed to send email', description: error?.message });
    } finally {
      setSending(false);
    }
  }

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
            <Mail className="h-6 w-6 text-muted-foreground" />
            Bulk Email
          </h2>
          <p className="text-muted-foreground">Send branded messages to users across the platform</p>
        </div>
        <Button variant="outline" onClick={fetchUsers}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-muted">
                <Users className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <div className="text-2xl font-bold">{users.length}</div>
                <p className="text-sm text-muted-foreground">Total Users</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{roleCounts.admins}</div>
            <p className="text-sm text-muted-foreground">Admins</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{roleCounts.merchants}</div>
            <p className="text-sm text-muted-foreground">Merchants</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{roleCounts.customers}</div>
            <p className="text-sm text-muted-foreground">Customers</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{selectedUserIds.size}</div>
            <p className="text-sm text-muted-foreground">Selected</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Send className="h-5 w-5" />
              Compose Message
            </CardTitle>
            <CardDescription>Choose a template or write a custom message</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Template</Label>
              <Select value={templateId} onValueChange={setTemplateId}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {EMAIL_TEMPLATES.map((template) => (
                    <SelectItem key={template.id} value={template.id}>
                      {template.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Subject</Label>
              <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Email subject" />
            </div>
            <div className="space-y-2">
              <Label>Message</Label>
              <Textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your message..."
                className="min-h-[220px]"
              />
            </div>
            <div className="flex items-center justify-between pt-4 border-t">
              <p className="text-sm text-muted-foreground">
                {selectedUserIds.size} recipient{selectedUserIds.size !== 1 ? 's' : ''} selected
              </p>
              <Button onClick={sendBroadcast} disabled={sending || selectedUserIds.size === 0}>
                {sending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Send className="h-4 w-4 mr-2" />}
                Send Email
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Select Recipients</CardTitle>
                <CardDescription>Filter and select users</CardDescription>
              </div>
              <Button variant="outline" size="sm" onClick={toggleSelectAll}>
                {selectedUserIds.size === filteredUsers.length ? 'Deselect All' : 'Select All'}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={() => selectByRole('admin')}>Admins</Button>
              <Button variant="outline" size="sm" onClick={() => selectByRole('merchant')}>Merchants</Button>
              <Button variant="outline" size="sm" onClick={() => selectByRole('customer')}>Customers</Button>
              <Button variant="outline" size="sm" onClick={() => selectByRole('no-role')}>No Role</Button>
            </div>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by email or name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger className="w-[170px]">
                  <SelectValue placeholder="Role filter" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles</SelectItem>
                  <SelectItem value="admin">Admins</SelectItem>
                  <SelectItem value="merchant">Merchants</SelectItem>
                  <SelectItem value="customer">Customers</SelectItem>
                  <SelectItem value="no-role">No Role</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="border rounded-lg max-h-[340px] overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">
                      <Checkbox
                        checked={selectedUserIds.size === filteredUsers.length && filteredUsers.length > 0}
                        onCheckedChange={toggleSelectAll}
                      />
                    </TableHead>
                    <TableHead>User</TableHead>
                    <TableHead>Role</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>
                        <Checkbox
                          checked={selectedUserIds.has(user.id)}
                          onCheckedChange={() => toggleUser(user.id)}
                        />
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{user.full_name || 'No name'}</div>
                          <div className="text-xs text-muted-foreground">{user.email}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {user.roles.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {user.roles.map((role) => (
                              <Badge key={role} variant="outline" className="text-xs capitalize">{role}</Badge>
                            ))}
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">No role</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                  {filteredUsers.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center text-muted-foreground py-8">
                        No users found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
