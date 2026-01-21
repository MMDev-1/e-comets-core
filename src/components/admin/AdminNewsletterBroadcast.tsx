import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { 
  Loader2, Mail, Send, Users, Store, Search, CheckCircle, 
  AlertCircle, Clock, RefreshCw, FileDown
} from 'lucide-react';
import { format } from 'date-fns';

interface NewsletterSubscriber {
  id: string;
  email: string;
  store_id: string;
  store_name?: string;
  is_active: boolean;
  subscribed_at: string;
}

interface BroadcastHistory {
  id: string;
  subject: string;
  recipients_count: number;
  sent_at: string;
  status: 'sent' | 'failed' | 'partial';
}

export function AdminNewsletterBroadcast() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [selectedSubscribers, setSelectedSubscribers] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [storeFilter, setStoreFilter] = useState<string>('all');
  const [stores, setStores] = useState<{ id: string; name: string }[]>([]);
  
  // Email form
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);

    // Fetch all stores
    const { data: storesData } = await supabase
      .from('stores')
      .select('id, name')
      .order('name');

    if (storesData) {
      setStores(storesData);
    }

    // Fetch all newsletter subscribers across all stores
    const { data: subscribersData } = await supabase
      .from('newsletter_subscribers')
      .select('*')
      .eq('is_active', true)
      .order('subscribed_at', { ascending: false });

    if (subscribersData && storesData) {
      const enrichedSubscribers = subscribersData.map(sub => ({
        ...sub,
        store_name: storesData.find(s => s.id === sub.store_id)?.name || 'Unknown Store'
      }));
      setSubscribers(enrichedSubscribers);
    }

    setLoading(false);
  }

  const filteredSubscribers = subscribers.filter(sub => {
    const matchesSearch = sub.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sub.store_name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStore = storeFilter === 'all' || sub.store_id === storeFilter;
    return matchesSearch && matchesStore;
  });

  const toggleSubscriber = (id: string) => {
    const newSelected = new Set(selectedSubscribers);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedSubscribers(newSelected);
  };

  const selectAll = () => {
    if (selectedSubscribers.size === filteredSubscribers.length) {
      setSelectedSubscribers(new Set());
    } else {
      setSelectedSubscribers(new Set(filteredSubscribers.map(s => s.id)));
    }
  };

  const selectByStore = (storeId: string) => {
    const storeSubscribers = subscribers.filter(s => s.store_id === storeId);
    const newSelected = new Set(selectedSubscribers);
    storeSubscribers.forEach(s => newSelected.add(s.id));
    setSelectedSubscribers(newSelected);
  };

  async function sendBroadcast() {
    if (!subject.trim() || !message.trim()) {
      toast({ title: 'Error', description: 'Please enter subject and message', variant: 'destructive' });
      return;
    }

    if (selectedSubscribers.size === 0) {
      toast({ title: 'Error', description: 'Please select at least one recipient', variant: 'destructive' });
      return;
    }

    setSending(true);

    const selectedEmails = subscribers
      .filter(s => selectedSubscribers.has(s.id))
      .map(s => s.email);

    try {
      // Call edge function to send emails
      const { data, error } = await supabase.functions.invoke('send-newsletter-broadcast', {
        body: {
          subject,
          message,
          recipients: selectedEmails
        }
      });

      if (error) throw error;

      toast({ 
        title: 'Newsletter Sent!', 
        description: `Successfully sent to ${selectedEmails.length} recipients` 
      });

      // Reset form
      setSubject('');
      setMessage('');
      setSelectedSubscribers(new Set());
    } catch (error: any) {
      toast({ 
        title: 'Error', 
        description: error.message || 'Failed to send newsletter', 
        variant: 'destructive' 
      });
    }

    setSending(false);
  }

  function exportEmails() {
    const emails = subscribers.map(s => s.email).join('\n');
    const blob = new Blob([emails], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `newsletter-subscribers-${format(new Date(), 'yyyy-MM-dd')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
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
            Newsletter Broadcast
          </h2>
          <p className="text-muted-foreground">Send emails to newsletter subscribers across all stores</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportEmails}>
            <FileDown className="h-4 w-4 mr-2" />
            Export Emails
          </Button>
          <Button variant="outline" onClick={fetchData}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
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
                <div className="text-2xl font-bold">{subscribers.length}</div>
                <p className="text-sm text-muted-foreground">Total Subscribers</p>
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
                <div className="text-2xl font-bold">{stores.length}</div>
                <p className="text-sm text-muted-foreground">Stores</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900">
                <CheckCircle className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{subscribers.filter(s => s.is_active).length}</div>
                <p className="text-sm text-muted-foreground">Active</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900">
                <Mail className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{selectedSubscribers.size}</div>
                <p className="text-sm text-muted-foreground">Selected</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Compose Email */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Send className="h-5 w-5" />
              Compose Broadcast
            </CardTitle>
            <CardDescription>Create your newsletter email</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Subject</Label>
              <Input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Enter email subject..."
              />
            </div>
            <div className="space-y-2">
              <Label>Message</Label>
              <Textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your newsletter content..."
                className="min-h-[200px]"
              />
            </div>
            <div className="flex items-center justify-between pt-4 border-t">
              <p className="text-sm text-muted-foreground">
                {selectedSubscribers.size} recipient{selectedSubscribers.size !== 1 ? 's' : ''} selected
              </p>
              <Button 
                onClick={sendBroadcast} 
                disabled={sending || selectedSubscribers.size === 0}
              >
                {sending ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Send className="h-4 w-4 mr-2" />
                )}
                Send Newsletter
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Subscriber Selection */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Select Recipients</CardTitle>
                <CardDescription>Choose who receives this newsletter</CardDescription>
              </div>
              <Button variant="outline" size="sm" onClick={selectAll}>
                {selectedSubscribers.size === filteredSubscribers.length ? 'Deselect All' : 'Select All'}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search emails..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
              <select
                value={storeFilter}
                onChange={(e) => setStoreFilter(e.target.value)}
                className="border rounded-md px-3 py-2 text-sm bg-background"
              >
                <option value="all">All Stores</option>
                {stores.map(store => (
                  <option key={store.id} value={store.id}>{store.name}</option>
                ))}
              </select>
            </div>

            {/* Quick Select by Store */}
            <div className="flex flex-wrap gap-2">
              {stores.slice(0, 5).map(store => {
                const count = subscribers.filter(s => s.store_id === store.id).length;
                return (
                  <Button
                    key={store.id}
                    variant="outline"
                    size="sm"
                    onClick={() => selectByStore(store.id)}
                  >
                    {store.name} ({count})
                  </Button>
                );
              })}
            </div>

            <div className="border rounded-lg max-h-[300px] overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">
                      <Checkbox 
                        checked={selectedSubscribers.size === filteredSubscribers.length && filteredSubscribers.length > 0}
                        onCheckedChange={selectAll}
                      />
                    </TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Store</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSubscribers.map((subscriber) => (
                    <TableRow key={subscriber.id}>
                      <TableCell>
                        <Checkbox
                          checked={selectedSubscribers.has(subscriber.id)}
                          onCheckedChange={() => toggleSubscriber(subscriber.id)}
                        />
                      </TableCell>
                      <TableCell className="font-medium">{subscriber.email}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{subscriber.store_name}</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                  {filteredSubscribers.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center text-muted-foreground py-8">
                        No subscribers found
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
