// Merchant Support Chat - Real-time chat with admin support
import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useStore } from '@/hooks/useStore';
import { MessageCircle, Send, HelpCircle, Loader2, Headphones, CheckCheck, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format, isToday, isYesterday } from 'date-fns';

interface Message {
  id: string;
  sender_id: string;
  sender_type: 'merchant' | 'admin';
  message: string;
  is_read: boolean;
  created_at: string;
}

interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
}

export function SupportChat() {
  const { user } = useAuth();
  const { store } = useStore();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Fetch messages
  useEffect(() => {
    if (!store?.id) return;

    const fetchMessages = async () => {
      const { data } = await supabase
        .from('support_messages')
        .select('*')
        .eq('store_id', store.id)
        .order('created_at', { ascending: true });
      
      if (data) {
        setMessages(data as Message[]);
        setUnreadCount(data.filter((m: any) => !m.is_read && m.sender_type === 'admin').length);
      }
    };

    fetchMessages();

    // Subscribe to new messages - realtime
    const channel = supabase
      .channel(`merchant-support-${store.id}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'support_messages',
        filter: `store_id=eq.${store.id}`,
      }, (payload) => {
        const newMsg = payload.new as Message;
        setMessages(prev => {
          // Prevent duplicates
          if (prev.some(m => m.id === newMsg.id)) return prev;
          return [...prev, newMsg];
        });
        if (newMsg.sender_type === 'admin' && !isOpen) {
          setUnreadCount(prev => prev + 1);
        }
      })
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'support_messages',
        filter: `store_id=eq.${store.id}`,
      }, (payload) => {
        setMessages(prev => prev.map(m => m.id === payload.new.id ? payload.new as Message : m));
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [store?.id, isOpen]);

  // Fetch FAQs
  useEffect(() => {
    const fetchFAQs = async () => {
      const { data } = await supabase
        .from('support_faq')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true });
      
      if (data) setFaqs(data as FAQ[]);
    };

    fetchFAQs();
  }, []);

  // Scroll to bottom on new messages
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // Focus input when opening
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  // Mark messages as read when opening
  useEffect(() => {
    if (isOpen && store?.id && unreadCount > 0) {
      supabase
        .from('support_messages')
        .update({ is_read: true })
        .eq('store_id', store.id)
        .eq('sender_type', 'admin')
        .eq('is_read', false)
        .then(() => setUnreadCount(0));
    }
  }, [isOpen, store?.id, unreadCount]);

  const handleSend = async () => {
    if (!newMessage.trim() || !store?.id || !user?.id || sending) return;

    const messageText = newMessage.trim();
    setNewMessage('');
    setSending(true);

    const { error } = await supabase.from('support_messages').insert({
      store_id: store.id,
      sender_id: user.id,
      sender_type: 'merchant',
      message: messageText,
    });

    if (error) {
      setNewMessage(messageText); // Restore on error
    }
    setSending(false);
  };

  const formatMessageTime = (dateStr: string) => {
    const date = new Date(dateStr);
    if (isToday(date)) {
      return format(date, 'HH:mm');
    } else if (isYesterday(date)) {
      return 'Yesterday ' + format(date, 'HH:mm');
    }
    return format(date, 'MMM d, HH:mm');
  };

  const groupedFaqs = faqs.reduce((acc, faq) => {
    if (!acc[faq.category]) acc[faq.category] = [];
    acc[faq.category].push(faq);
    return acc;
  }, {} as Record<string, FAQ[]>);

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button
          size="icon"
          className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-2xl z-50 bg-gradient-to-br from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 transition-all hover:scale-105"
        >
          <MessageCircle className="h-6 w-6" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 h-6 w-6 rounded-full bg-destructive text-destructive-foreground text-xs font-bold flex items-center justify-center animate-pulse">
              {unreadCount}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:w-[420px] p-0 flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground p-4">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-full bg-white/20 flex items-center justify-center">
              <Headphones className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-semibold text-lg">Support Chat</h3>
              <p className="text-sm text-primary-foreground/80 flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                We typically reply within 1 hour
              </p>
            </div>
          </div>
        </div>

        <div className="flex-1 flex flex-col overflow-hidden">
          {/* FAQ Section - Only show when no messages */}
          {faqs.length > 0 && messages.length === 0 && (
            <div className="p-4 border-b">
              <div className="flex items-center gap-2 mb-3">
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Quick Answers</span>
              </div>
              <Accordion type="single" collapsible className="w-full">
                {Object.entries(groupedFaqs).slice(0, 3).map(([category, categoryFaqs]) => (
                  <AccordionItem key={category} value={category} className="border-0">
                    <AccordionTrigger className="text-sm py-2 hover:no-underline">
                      <span className="capitalize">{category}</span>
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-2">
                        {categoryFaqs.slice(0, 2).map((faq) => (
                          <div key={faq.id} className="p-3 rounded-lg bg-muted/50">
                            <p className="text-sm font-medium">{faq.question}</p>
                            <p className="text-xs text-muted-foreground mt-1">{faq.answer}</p>
                          </div>
                        ))}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          )}

          {/* Messages */}
          <ScrollArea className="flex-1 p-4">
            <div className="space-y-4">
              {messages.length === 0 ? (
                <div className="text-center py-12">
                  <div className="h-16 w-16 rounded-full bg-muted/50 flex items-center justify-center mx-auto mb-4">
                    <MessageCircle className="h-8 w-8 text-muted-foreground/50" />
                  </div>
                  <p className="font-medium text-foreground">Start a conversation</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Our support team is here to help
                  </p>
                </div>
              ) : (
                messages.map((msg, idx) => {
                  const isMerchant = msg.sender_type === 'merchant';
                  const showAvatar = idx === 0 || messages[idx - 1].sender_type !== msg.sender_type;
                  
                  return (
                    <div
                      key={msg.id}
                      className={cn(
                        "flex gap-2",
                        isMerchant ? "flex-row-reverse" : "flex-row"
                      )}
                    >
                      {showAvatar ? (
                        <Avatar className="h-8 w-8 shrink-0">
                          <AvatarFallback className={cn(
                            "text-xs font-medium",
                            isMerchant ? "bg-primary text-primary-foreground" : "bg-muted"
                          )}>
                            {isMerchant ? 'ME' : 'S'}
                          </AvatarFallback>
                        </Avatar>
                      ) : (
                        <div className="w-8 shrink-0" />
                      )}
                      <div
                        className={cn(
                          "max-w-[75%] rounded-2xl px-4 py-2.5",
                          isMerchant
                            ? "bg-primary text-primary-foreground rounded-tr-sm"
                            : "bg-muted rounded-tl-sm"
                        )}
                      >
                        <p className="text-sm leading-relaxed">{msg.message}</p>
                        <div className={cn(
                          "flex items-center gap-1 mt-1",
                          isMerchant ? "justify-end" : "justify-start"
                        )}>
                          <span className={cn(
                            "text-[10px]",
                            isMerchant ? "text-primary-foreground/70" : "text-muted-foreground"
                          )}>
                            {formatMessageTime(msg.created_at)}
                          </span>
                          {isMerchant && (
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
                })
              )}
              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>

          {/* Input */}
          <div className="p-4 border-t bg-background">
            <div className="flex gap-2">
              <Input
                ref={inputRef}
                placeholder="Type your message..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
                disabled={sending}
                className="flex-1 rounded-full px-4"
              />
              <Button 
                onClick={handleSend} 
                disabled={sending || !newMessage.trim()}
                size="icon"
                className="rounded-full shrink-0"
              >
                {sending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
