// Admin Support Chat - Pure Real-time Live Chat Management
import { useState, useEffect, useRef, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useSupportChat } from '@/hooks/useSupportChat';
import { 
  MessageCircle, Send, Loader2, Search, CheckCheck, Clock,
  Inbox, Users, MessageSquare, Bell, Sparkles, Store
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { format, isToday, isYesterday, formatDistanceToNow } from 'date-fns';

interface StoreConversation {
  store_id: string;
  store_name: string;
  last_message: string;
  last_message_at: string;
  unread_count: number;
  is_typing?: boolean;
}

export default function AdminSupportChat() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<StoreConversation[]>([]);
  const [selectedStore, setSelectedStore] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Use the shared hook for the selected conversation
  const {
    messages,
    loading: messagesLoading,
    sending,
    isOtherTyping,
    sendMessage,
    markAsRead,
    broadcastTyping,
    stopTyping,
  } = useSupportChat({
    storeId: selectedStore || undefined,
    userId: user?.id,
    userType: 'admin',
    onNewMessage: (msg) => {
      // Refresh conversations when new message arrives
      fetchConversations();
      
      // Show notification
      if ('Notification' in window && Notification.permission === 'granted' && document.hidden) {
        const conv = conversations.find(c => c.store_id === msg.store_id);
        new Notification(`Message from ${conv?.store_name || 'Store'}`, {
          body: msg.message.slice(0, 100),
          icon: '/favicon-192x192.png',
          tag: 'admin-support',
        });
      }
    },
  });

  // Fetch all conversations
  const fetchConversations = useCallback(async () => {
    const { data: messagesData } = await supabase
      .from('support_messages')
      .select('store_id, message, created_at, is_read, sender_type')
      .order('created_at', { ascending: false });

    if (messagesData) {
      const storeIds = [...new Set(messagesData.map((m: any) => m.store_id))];
      
      const { data: stores } = await supabase
        .from('stores')
        .select('id, name')
        .in('id', storeIds);

      const storeMap = new Map(stores?.map((s: any) => [s.id, s.name]) || []);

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

      const sorted = Array.from(convMap.values()).sort(
        (a, b) => new Date(b.last_message_at).getTime() - new Date(a.last_message_at).getTime()
      );
      setConversations(sorted);
    }
    setLoading(false);
  }, []);

  // Request notification permission
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // Initial fetch + realtime subscription for all conversations
  useEffect(() => {
    fetchConversations();

    const channel = supabase
      .channel('admin-support-all')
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
  }, [fetchConversations]);

  // Mark as read when selecting a store
  useEffect(() => {
    if (selectedStore) {
      markAsRead();
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [selectedStore, markAsRead]);

  // Scroll to bottom
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOtherTyping]);

  const handleSend = async () => {
    if (!newMessage.trim()) return;
    
    const text = newMessage;
    setNewMessage('');
    stopTyping();
    
    const success = await sendMessage(text);
    if (success) {
      fetchConversations();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewMessage(e.target.value);
    broadcastTyping();
  };

  const formatMessageTime = useCallback((dateStr: string) => {
    const date = new Date(dateStr);
    if (isToday(date)) return format(date, 'HH:mm');
    if (isYesterday(date)) return 'Yesterday ' + format(date, 'HH:mm');
    return format(date, 'MMM d, HH:mm');
  }, []);

  const formatLastActive = (dateStr: string) => {
    return formatDistanceToNow(new Date(dateStr), { addSuffix: true });
  };

  const formatDateSeparator = (dateStr: string) => {
    const date = new Date(dateStr);
    if (isToday(date)) return 'Today';
    if (isYesterday(date)) return 'Yesterday';
    return format(date, 'MMMM d, yyyy');
  };

  // Group messages by date
  const groupedMessages = messages.reduce((groups, msg) => {
    const dateKey = format(new Date(msg.created_at), 'yyyy-MM-dd');
    if (!groups[dateKey]) groups[dateKey] = [];
    groups[dateKey].push(msg);
    return groups;
  }, {} as Record<string, typeof messages>);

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
            <MessageSquare className="h-6 w-6 text-primary" />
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
            <Badge variant="destructive" className="h-7 px-3 gap-1.5 animate-pulse">
              <Bell className="h-3.5 w-3.5" />
              {totalUnread} unread
            </Badge>
          )}
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6 h-[calc(100vh-220px)] min-h-[500px]">
        {/* Conversations List */}
        <Card className="col-span-4 flex flex-col overflow-hidden">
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
                <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-3">
                  <Inbox className="h-8 w-8 text-muted-foreground" />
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
                      "w-full p-4 text-left transition-all",
                      selectedStore === conv.store_id 
                        ? "bg-primary/5 border-l-4 border-l-primary" 
                        : "hover:bg-muted/50 border-l-4 border-l-transparent",
                      conv.unread_count > 0 && "bg-amber-50/50 dark:bg-amber-950/10"
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <Avatar className="h-11 w-11 shrink-0 shadow-sm">
                        <AvatarFallback className={cn(
                          "text-sm font-semibold",
                          conv.unread_count > 0 
                            ? "bg-gradient-to-br from-primary to-primary/70 text-primary-foreground"
                            : "bg-gradient-to-br from-muted to-muted/70"
                        )}>
                          {conv.store_name.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className={cn(
                            "font-medium text-sm truncate",
                            conv.unread_count > 0 && "font-semibold"
                          )}>
                            {conv.store_name}
                          </span>
                          {conv.unread_count > 0 && (
                            <Badge variant="destructive" className="h-5 min-w-5 px-1.5 text-[10px] shrink-0">
                              {conv.unread_count}
                            </Badge>
                          )}
                        </div>
                        <p className={cn(
                          "text-xs truncate mt-0.5",
                          conv.unread_count > 0 ? "text-foreground font-medium" : "text-muted-foreground"
                        )}>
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
        <Card className="col-span-8 flex flex-col overflow-hidden">
          {selectedStore ? (
            <>
              {/* Chat Header */}
              <CardHeader className="pb-3 border-b shrink-0 bg-gradient-to-r from-muted/30 to-transparent">
                <div className="flex items-center gap-3">
                  <Avatar className="h-12 w-12 shadow-sm">
                    <AvatarFallback className="bg-gradient-to-br from-primary/10 to-primary/5 text-primary text-sm font-semibold">
                      {selectedConversation?.store_name.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-base">{selectedConversation?.store_name}</CardTitle>
                      <Store className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                      {isOtherTyping ? (
                        <>
                          <span className="flex gap-0.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                          </span>
                          Merchant is typing...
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
                {messagesLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="text-center py-12 px-4">
                    <div className="h-20 w-20 rounded-full bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center mx-auto mb-4">
                      <Sparkles className="h-10 w-10 text-muted-foreground/50" />
                    </div>
                    <p className="font-medium">Start the conversation</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Send a message to begin helping this merchant
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {Object.entries(groupedMessages).map(([dateKey, dayMessages]) => (
                      <div key={dateKey}>
                        {/* Date separator */}
                        <div className="flex items-center gap-3 my-4">
                          <div className="flex-1 h-px bg-border" />
                          <span className="text-xs text-muted-foreground font-medium px-2">
                            {formatDateSeparator(dayMessages[0].created_at)}
                          </span>
                          <div className="flex-1 h-px bg-border" />
                        </div>
                        
                        {/* Messages */}
                        <div className="space-y-2">
                          {dayMessages.map((msg, idx) => {
                            const isAdmin = msg.sender_type === 'admin';
                            const showAvatar = idx === 0 || dayMessages[idx - 1].sender_type !== msg.sender_type;
                            const isTemp = msg.id.startsWith('temp-');
                            
                            return (
                              <div
                                key={msg.id}
                                className={cn(
                                  "flex gap-2",
                                  isAdmin ? "flex-row-reverse" : "flex-row",
                                  isTemp && "opacity-70"
                                )}
                              >
                                {showAvatar ? (
                                  <Avatar className="h-8 w-8 shrink-0 shadow-sm">
                                    <AvatarFallback className={cn(
                                      "text-xs font-semibold",
                                      isAdmin 
                                        ? "bg-gradient-to-br from-primary to-primary/70 text-primary-foreground" 
                                        : "bg-gradient-to-br from-muted to-muted/70"
                                    )}>
                                      {isAdmin ? 'You' : selectedConversation?.store_name.slice(0, 2).toUpperCase()}
                                    </AvatarFallback>
                                  </Avatar>
                                ) : (
                                  <div className="w-8 shrink-0" />
                                )}
                                <div
                                  className={cn(
                                    "max-w-[70%] rounded-2xl px-4 py-2.5 shadow-sm",
                                    isAdmin
                                      ? "bg-gradient-to-br from-primary to-primary/90 text-primary-foreground rounded-tr-md"
                                      : "bg-muted rounded-tl-md"
                                  )}
                                >
                                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.message}</p>
                                  <div className={cn(
                                    "flex items-center gap-1 mt-1",
                                    isAdmin ? "justify-end" : "justify-start"
                                  )}>
                                    <span className={cn(
                                      "text-[10px]",
                                      isAdmin ? "text-primary-foreground/60" : "text-muted-foreground"
                                    )}>
                                      {isTemp ? 'Sending...' : formatMessageTime(msg.created_at)}
                                    </span>
                                    {isAdmin && !isTemp && (
                                      msg.is_read ? (
                                        <CheckCheck className="h-3 w-3 text-primary-foreground/60" />
                                      ) : (
                                        <Clock className="h-3 w-3 text-primary-foreground/40" />
                                      )
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                    
                    {/* Typing indicator */}
                    {isOtherTyping && (
                      <div className="flex gap-2">
                        <Avatar className="h-8 w-8 shrink-0 shadow-sm">
                          <AvatarFallback className="bg-gradient-to-br from-muted to-muted/70 text-xs font-semibold">
                            {selectedConversation?.store_name.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="bg-muted rounded-2xl rounded-tl-md px-4 py-3 shadow-sm">
                          <div className="flex gap-1">
                            <span className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                            <span className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                            <span className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                          </div>
                        </div>
                      </div>
                    )}
                    
                    <div ref={messagesEndRef} />
                  </div>
                )}
              </ScrollArea>

              {/* Input */}
              <div className="p-4 border-t bg-muted/30 shrink-0">
                <div className="flex gap-3">
                  <Input
                    ref={inputRef}
                    placeholder="Type your reply..."
                    value={newMessage}
                    onChange={handleInputChange}
                    onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
                    onBlur={stopTyping}
                    disabled={sending}
                    className="flex-1 bg-background"
                  />
                  <Button onClick={handleSend} disabled={!newMessage.trim()} className="px-6 shadow-md">
                    <Send className="h-4 w-4 mr-2" />
                    Send
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center px-4">
                <div className="h-24 w-24 rounded-full bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center mx-auto mb-4">
                  <MessageCircle className="h-12 w-12 text-muted-foreground/30" />
                </div>
                <h3 className="font-semibold text-lg">Select a conversation</h3>
                <p className="text-muted-foreground mt-1">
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
