// Merchant Support Chat - Real-time chat with admin support
import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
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
import { MessageCircle, Send, HelpCircle, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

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
  const messagesEndRef = useRef<HTMLDivElement>(null);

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

    // Subscribe to new messages
    const channel = supabase
      .channel('support-messages')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'support_messages',
        filter: `store_id=eq.${store.id}`,
      }, (payload) => {
        setMessages(prev => [...prev, payload.new as Message]);
        if ((payload.new as Message).sender_type === 'admin') {
          setUnreadCount(prev => prev + 1);
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [store?.id]);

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
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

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
    if (!newMessage.trim() || !store?.id || !user?.id) return;

    setSending(true);
    const { error } = await supabase.from('support_messages').insert({
      store_id: store.id,
      sender_id: user.id,
      sender_type: 'merchant',
      message: newMessage.trim(),
    });

    if (!error) {
      setNewMessage('');
    }
    setSending(false);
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
          variant="outline"
          size="icon"
          className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg z-50 bg-primary text-primary-foreground hover:bg-primary/90"
        >
          <MessageCircle className="h-6 w-6" />
          {unreadCount > 0 && (
            <Badge 
              variant="destructive" 
              className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs"
            >
              {unreadCount}
            </Badge>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="w-[400px] sm:w-[540px] flex flex-col">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            Support Chat
          </SheetTitle>
        </SheetHeader>

        <div className="flex-1 flex flex-col mt-4 overflow-hidden">
          {/* FAQ Section */}
          {faqs.length > 0 && messages.length === 0 && (
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-2">
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Quick Answers</span>
              </div>
              <Accordion type="single" collapsible className="w-full">
                {Object.entries(groupedFaqs).map(([category, categoryFaqs]) => (
                  <AccordionItem key={category} value={category}>
                    <AccordionTrigger className="text-sm capitalize">
                      {category}
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-2">
                        {categoryFaqs.map((faq) => (
                          <div key={faq.id} className="p-2 rounded-lg bg-muted/50">
                            <p className="text-sm font-medium">{faq.question}</p>
                            <p className="text-xs text-muted-foreground mt-1">{faq.answer}</p>
                          </div>
                        ))}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
              <Separator className="my-4" />
            </div>
          )}

          {/* Messages */}
          <ScrollArea className="flex-1 pr-4">
            <div className="space-y-3">
              {messages.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <MessageCircle className="h-12 w-12 mx-auto mb-2 opacity-20" />
                  <p className="text-sm">No messages yet</p>
                  <p className="text-xs">Start a conversation with our support team</p>
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      "flex flex-col max-w-[80%] rounded-lg p-3",
                      msg.sender_type === 'merchant'
                        ? "ml-auto bg-primary text-primary-foreground"
                        : "bg-muted"
                    )}
                  >
                    <p className="text-sm">{msg.message}</p>
                    <span className={cn(
                      "text-[10px] mt-1 self-end",
                      msg.sender_type === 'merchant' ? "opacity-70" : "text-muted-foreground"
                    )}>
                      {format(new Date(msg.created_at), 'HH:mm')}
                    </span>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>

          {/* Input */}
          <div className="flex gap-2 mt-4 pt-4 border-t">
            <Input
              placeholder="Type a message..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
              disabled={sending}
            />
            <Button onClick={handleSend} disabled={sending || !newMessage.trim()}>
              {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
