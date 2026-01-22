// Admin Support Chat - View and respond to merchant support messages
import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { 
  MessageCircle, Send, Store, Loader2, Search, CheckCheck, Clock,
  Inbox, Users, MessageSquare
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { format, isToday, isYesterday, formatDistanceToNow } from 'date-fns';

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
  is_online: boolean;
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
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Fetch all conversations
  const fetchConversations = async () => {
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
            is_online: Math.random() > 0.5, // Mock online status
          });
        }
        if (!msg.is_read && msg.sender_type === 'merchant') {
          const conv = convMap.get(msg.store_id)!;
          conv.unread_count++;
        }
      });

      // Sort by last message
      const sorted = Array.from(convMap.values()).sort(
        (a, b) => new Date(b.last_message_at).getTime() - new Date(a.last_message_at).getTime()
      );
      setConversations(sorted);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchConversations();

    // Subscribe to all new messages for realtime updates
    const channel = supabase
      .channel('admin-support-global')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'support_messages',
      }, (payload) => {
        // Refresh conversations list
        fetchConversations();
        
        // If the new message is for the selected store, add it to messages
        const newMsg = payload.new as Message;
        if (newMsg.store_id === selectedStore) {
          setMessages(prev => {
            if (prev.some(m => m.id === newMsg.id)) return prev;
            return [...prev, newMsg];
          });
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [selectedStore]);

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
        
        // Refresh conversations to update unread count
        fetchConversations();
      }
    };

    fetchMessages();

    // Subscribe to messages for this specific store
    const channel = supabase
      .channel(`admin-store-${selectedStore}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'support_messages',
        filter: `store_id=eq.${selectedStore}`,
      }, (payload) => {
        const newMsg = payload.new as Message;
        setMessages(prev => {
          if (prev.some(m => m.id === newMsg.id)) return prev;
          return [...prev, newMsg];
        });
        
        // Mark as read immediately if from merchant
        if (newMsg.sender_type === 'merchant') {
          supabase
            .from('support_messages')
            .update({ is_read: true })
            .eq('id', newMsg.id);
        }
      })
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'support_messages',
        filter: `store_id=eq.${selectedStore}`,
      }, (payload) => {
        setMessages(prev => prev.map(m => m.id === payload.new.id ? payload.new as Message : m));
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [selectedStore]);

  // Scroll to bottom
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // Focus input on store select
  useEffect(() => {
    if (selectedStore) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [selectedStore]);

  const handleSend = async () => {
    if (!newMessage.trim() || !selectedStore || !user?.id || sending) return;

    const messageText = newMessage.trim();
    setNewMessage('');
    setSending(true);

    await supabase.from('support_messages').insert({
      store_id: selectedStore,
      sender_id: user.id,
      sender_type: 'admin',
      message: messageText,
    });

    setSending(false);
  };

  const formatMessageTime = (dateStr: string) => {
    const date = new Date(dateStr);
    if (isToday(date)) return format(date, 'HH:mm');
    if (isYesterday(date)) return 'Yesterday ' + format(date, 'HH:mm');
    return format(date, 'MMM d, HH:mm');
  };

  const formatLastActive = (dateStr: string) => {
    return formatDistanceToNow(new Date(dateStr), { addSuffix: true });
  };

  const filteredConversations = conversations.filter(c =>
    c.store_name.toLowerCase().includes(search.toLowerCase())
  );

  const selectedConversation = conversations.find(c => c.store_id === selectedStore);
  const totalUnread = conversations.reduce((sum, c) => sum + c.unread_count, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <MessageSquare className="h-6 w-6" />
            Live Chat
          </h1>
          <p className="text-muted-foreground">Real-time support conversations with merchants</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-muted">
            <Users className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">{conversations.length} Chats</span>
          </div>
          {totalUnread > 0 && (
            <Badge variant="destructive" className="h-6 px-2">
              {totalUnread} unread
            </Badge>
          )}
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6 h-[calc(100vh-220px)] min-h-[500px]">
        {/* Conversations List */}
        <Card className="col-span-4 flex flex-col">
          <CardHeader className="pb-3 border-b shrink-0">
            <div className="flex items-center justify-between mb-3">
              <CardTitle className="text-base">Conversations</CardTitle>
              <Badge variant="secondary">{filteredConversations.length}</Badge>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search stores..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
          </CardHeader>
          <ScrollArea className="flex-1">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="text-center py-12 px-4">
                <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-3">
                  <Inbox className="h-6 w-6 text-muted-foreground" />
                </div>
                <p className="font-medium">No conversations</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Merchant messages will appear here
                </p>
              </div>
            ) : (
              <div className="divide-y">
                {filteredConversations.map((conv) => (
                  <button
                    key={conv.store_id}
                    onClick={() => setSelectedStore(conv.store_id)}
                    className={cn(
                      "w-full p-4 text-left hover:bg-muted/50 transition-colors",
                      selectedStore === conv.store_id && "bg-primary/5 border-l-2 border-l-primary"
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <div className="relative">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback className="bg-primary/10 text-primary text-sm font-medium">
                            {conv.store_name.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        {conv.is_online && (
                          <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 border-2 border-background" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-sm truncate">{conv.store_name}</span>
                          {conv.unread_count > 0 && (
                            <Badge variant="destructive" className="h-5 min-w-5 px-1.5 text-[10px]">
                              {conv.unread_count}
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground truncate mt-0.5">
                          {conv.last_message}
                        </p>
                        <p className="text-[10px] text-muted-foreground mt-1">
                          {formatLastActive(conv.last_message_at)}
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </ScrollArea>
        </Card>

        {/* Chat Area */}
        <Card className="col-span-8 flex flex-col">
          {selectedStore ? (
            <>
              {/* Chat Header */}
              <CardHeader className="pb-3 border-b shrink-0">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="bg-primary/10 text-primary text-sm font-medium">
                      {selectedConversation?.store_name.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <CardTitle className="text-base">{selectedConversation?.store_name}</CardTitle>
                    <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                      {selectedConversation?.is_online ? (
                        <>
                          <span className="h-2 w-2 rounded-full bg-emerald-500" />
                          Online now
                        </>
                      ) : (
                        <>
                          <span className="h-2 w-2 rounded-full bg-muted-foreground/50" />
                          Last active {formatLastActive(selectedConversation?.last_message_at || '')}
                        </>
                      )}
                    </p>
                  </div>
                </div>
              </CardHeader>

              {/* Messages */}
              <ScrollArea className="flex-1 p-4">
                <div className="space-y-4">
                  {messages.map((msg, idx) => {
                    const isAdmin = msg.sender_type === 'admin';
                    const showAvatar = idx === 0 || messages[idx - 1].sender_type !== msg.sender_type;
                    
                    return (
                      <div
                        key={msg.id}
                        className={cn(
                          "flex gap-2",
                          isAdmin ? "flex-row-reverse" : "flex-row"
                        )}
                      >
                        {showAvatar ? (
                          <Avatar className="h-8 w-8 shrink-0">
                            <AvatarFallback className={cn(
                              "text-xs font-medium",
                              isAdmin ? "bg-primary text-primary-foreground" : "bg-muted"
                            )}>
                              {isAdmin ? 'AD' : selectedConversation?.store_name.slice(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                        ) : (
                          <div className="w-8 shrink-0" />
                        )}
                        <div
                          className={cn(
                            "max-w-[70%] rounded-2xl px-4 py-2.5",
                            isAdmin
                              ? "bg-primary text-primary-foreground rounded-tr-sm"
                              : "bg-muted rounded-tl-sm"
                          )}
                        >
                          <p className="text-sm leading-relaxed">{msg.message}</p>
                          <div className={cn(
                            "flex items-center gap-1 mt-1",
                            isAdmin ? "justify-end" : "justify-start"
                          )}>
                            <span className={cn(
                              "text-[10px]",
                              isAdmin ? "text-primary-foreground/70" : "text-muted-foreground"
                            )}>
                              {formatMessageTime(msg.created_at)}
                            </span>
                            {isAdmin && (
                              msg.is_read ? (
                                <CheckCheck className="h-3 w-3 text-primary-foreground/70" />
                              ) : (
                                <Clock className="h-3 w-3 text-primary-foreground/50" />
                              )
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>
              </ScrollArea>

              {/* Input */}
              <div className="p-4 border-t shrink-0">
                <div className="flex gap-3">
                  <Input
                    ref={inputRef}
                    placeholder="Type your reply..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
                    disabled={sending}
                    className="flex-1"
                  />
                  <Button onClick={handleSend} disabled={sending || !newMessage.trim()}>
                    {sending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <>
                        <Send className="h-4 w-4 mr-2" />
                        Send
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center px-4">
                <div className="h-20 w-20 rounded-full bg-muted/50 flex items-center justify-center mx-auto mb-4">
                  <MessageCircle className="h-10 w-10 text-muted-foreground/50" />
                </div>
                <h3 className="text-lg font-medium">Select a conversation</h3>
                <p className="text-sm text-muted-foreground mt-1 max-w-sm">
                  Choose a merchant from the list to view and respond to their messages
                </p>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
