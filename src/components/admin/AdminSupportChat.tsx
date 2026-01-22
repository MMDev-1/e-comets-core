// Admin Support Chat - View and respond to merchant support messages
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { MessageCircle, Send, Store, Loader2, Search, Circle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

interface Message {
  id: string;
  store_id: string;
  sender_id: string;
  sender_type: 'merchant' | 'admin';
  message: string;
  is_read: boolean;
  created_at: string;
}

interface StoreConversation {
  store_id: string;
  store_name: string;
  last_message: string;
  last_message_at: string;
  unread_count: number;
}

export default function AdminSupportChat() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<StoreConversation[]>([]);
  const [selectedStore, setSelectedStore] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Fetch all conversations
  useEffect(() => {
    const fetchConversations = async () => {
      setLoading(true);
      
      // Get all messages grouped by store
      const { data: messagesData } = await supabase
        .from('support_messages')
        .select('store_id, message, created_at, is_read, sender_type')
        .order('created_at', { ascending: false });

      if (messagesData) {
        // Get unique store IDs
        const storeIds = [...new Set(messagesData.map((m: any) => m.store_id))];
        
        // Fetch store names
        const { data: stores } = await supabase
          .from('stores')
          .select('id, name')
          .in('id', storeIds);

        const storeMap = new Map(stores?.map((s: any) => [s.id, s.name]) || []);

        // Group messages by store
        const convMap = new Map<string, StoreConversation>();
        messagesData.forEach((msg: any) => {
          if (!convMap.has(msg.store_id)) {
            convMap.set(msg.store_id, {
              store_id: msg.store_id,
              store_name: storeMap.get(msg.store_id) || 'Unknown Store',
              last_message: msg.message,
              last_message_at: msg.created_at,
              unread_count: 0,
            });
          }
          if (!msg.is_read && msg.sender_type === 'merchant') {
            const conv = convMap.get(msg.store_id)!;
            conv.unread_count++;
          }
        });

        setConversations(Array.from(convMap.values()));
      }
      setLoading(false);
    };

    fetchConversations();

    // Subscribe to new messages
    const channel = supabase
      .channel('admin-support')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'support_messages',
      }, () => {
        fetchConversations();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Fetch messages for selected store
  useEffect(() => {
    if (!selectedStore) return;

    const fetchMessages = async () => {
      const { data } = await supabase
        .from('support_messages')
        .select('*')
        .eq('store_id', selectedStore)
        .order('created_at', { ascending: true });

      if (data) {
        setMessages(data as Message[]);
        // Mark as read
        await supabase
          .from('support_messages')
          .update({ is_read: true })
          .eq('store_id', selectedStore)
          .eq('sender_type', 'merchant')
          .eq('is_read', false);
      }
    };

    fetchMessages();

    // Subscribe to messages for this store
    const channel = supabase
      .channel(`store-${selectedStore}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'support_messages',
        filter: `store_id=eq.${selectedStore}`,
      }, (payload) => {
        setMessages(prev => [...prev, payload.new as Message]);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [selectedStore]);

  const handleSend = async () => {
    if (!newMessage.trim() || !selectedStore || !user?.id) return;

    setSending(true);
    await supabase.from('support_messages').insert({
      store_id: selectedStore,
      sender_id: user.id,
      sender_type: 'admin',
      message: newMessage.trim(),
    });

    setNewMessage('');
    setSending(false);
  };

  const filteredConversations = conversations.filter(c =>
    c.store_name.toLowerCase().includes(search.toLowerCase())
  );

  const selectedConversation = conversations.find(c => c.store_id === selectedStore);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Support Chat</h1>
        <p className="text-muted-foreground">Communicate with merchants in real-time</p>
      </div>

      <div className="grid grid-cols-3 gap-6 h-[600px]">
        {/* Conversations List */}
        <Card className="col-span-1">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Conversations</CardTitle>
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search stores..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8"
              />
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[480px]">
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : filteredConversations.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <MessageCircle className="h-8 w-8 mx-auto mb-2 opacity-20" />
                  <p className="text-sm">No conversations yet</p>
                </div>
              ) : (
                filteredConversations.map((conv) => (
                  <button
                    key={conv.store_id}
                    onClick={() => setSelectedStore(conv.store_id)}
                    className={cn(
                      "w-full p-4 text-left hover:bg-muted/50 transition-colors border-b",
                      selectedStore === conv.store_id && "bg-muted"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <Store className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="font-medium truncate">{conv.store_name}</span>
                          {conv.unread_count > 0 && (
                            <Badge variant="destructive" className="h-5 min-w-5 p-0 flex items-center justify-center">
                              {conv.unread_count}
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground truncate">{conv.last_message}</p>
                        <p className="text-[10px] text-muted-foreground">
                          {format(new Date(conv.last_message_at), 'MMM d, HH:mm')}
                        </p>
                      </div>
                    </div>
                  </button>
                ))
              )}
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Chat Area */}
        <Card className="col-span-2 flex flex-col">
          {selectedStore ? (
            <>
              <CardHeader className="pb-3 border-b">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Store className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">{selectedConversation?.store_name}</CardTitle>
                    <CardDescription className="flex items-center gap-1">
                      <Circle className="h-2 w-2 fill-green-500 text-green-500" />
                      Online
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col p-4">
                <ScrollArea className="flex-1 pr-4">
                  <div className="space-y-3">
                    {messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={cn(
                          "flex flex-col max-w-[70%] rounded-lg p-3",
                          msg.sender_type === 'admin'
                            ? "ml-auto bg-primary text-primary-foreground"
                            : "bg-muted"
                        )}
                      >
                        <p className="text-sm">{msg.message}</p>
                        <span className={cn(
                          "text-[10px] mt-1 self-end",
                          msg.sender_type === 'admin' ? "opacity-70" : "text-muted-foreground"
                        )}>
                          {format(new Date(msg.created_at), 'HH:mm')}
                        </span>
                      </div>
                    ))}
                  </div>
                </ScrollArea>

                <div className="flex gap-2 mt-4 pt-4 border-t">
                  <Input
                    placeholder="Type a reply..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
                    disabled={sending}
                  />
                  <Button onClick={handleSend} disabled={sending || !newMessage.trim()}>
                    {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  </Button>
                </div>
              </CardContent>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <MessageCircle className="h-16 w-16 mx-auto mb-4 opacity-20" />
                <p className="text-lg font-medium">Select a conversation</p>
                <p className="text-sm">Choose a store to view and respond to messages</p>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
