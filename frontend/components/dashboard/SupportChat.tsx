// Merchant Support Chat - Pure Real-time Live Chat
import { useState, useEffect, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from '@/components/ui/sheet';
import { useAuth } from '@/hooks/useAuth';
import { useStore } from '@/hooks/useStore';
import { useSupportChat } from '@/hooks/useSupportChat';
import { 
  MessageCircle, Send, Loader2, Headphones, CheckCheck, Clock, 
  Sparkles, X, Minimize2 
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { format, isToday, isYesterday } from 'date-fns';

export function SupportChat() {
  const { user } = useAuth();
  const { store } = useStore();
  const [isOpen, setIsOpen] = useState(false);
  const [newMessage, setNewMessage] = useState('');
  const [isMinimized, setIsMinimized] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const {
    messages,
    loading,
    sending,
    unreadCount,
    isOtherTyping,
    sendMessage,
    markAsRead,
    broadcastTyping,
    stopTyping,
  } = useSupportChat({
    storeId: store?.id,
    userId: user?.id,
    userType: 'merchant',
  });

  // Scroll to bottom on new messages
  useEffect(() => {
    if (messagesEndRef.current && !isMinimized) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOtherTyping, isMinimized]);

  // Focus input when opening
  useEffect(() => {
    if (isOpen && !isMinimized) {
      setTimeout(() => inputRef.current?.focus(), 100);
      markAsRead();
    }
  }, [isOpen, isMinimized, markAsRead]);

  const handleSend = async () => {
    if (!newMessage.trim()) return;
    
    const text = newMessage;
    setNewMessage('');
    stopTyping();
    
    await sendMessage(text);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewMessage(e.target.value);
    broadcastTyping();
  };

  const formatMessageTime = useCallback((dateStr: string) => {
    const date = new Date(dateStr);
    if (isToday(date)) {
      return format(date, 'HH:mm');
    } else if (isYesterday(date)) {
      return 'Yesterday ' + format(date, 'HH:mm');
    }
    return format(date, 'MMM d, HH:mm');
  }, []);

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

  if (!store || !user) return null;

  return (
    <>
      {/* Floating Button */}
      <Button
        onClick={() => setIsOpen(true)}
        size="icon"
        className={cn(
          "fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-2xl z-50 transition-all duration-300",
          "bg-gradient-to-br from-primary via-primary to-primary/80",
          "hover:scale-110 hover:shadow-primary/25 hover:shadow-xl",
          isOpen && "scale-0 opacity-0"
        )}
      >
        <MessageCircle className="h-6 w-6" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 h-6 w-6 rounded-full bg-destructive text-destructive-foreground text-xs font-bold flex items-center justify-center animate-bounce">
            {unreadCount}
          </span>
        )}
      </Button>

      {/* Chat Window - Fixed Position */}
      <div
        className={cn(
          "fixed bottom-6 right-6 z-50 transition-all duration-300 ease-out",
          isOpen ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8 pointer-events-none",
          isMinimized ? "w-72" : "w-96"
        )}
      >
        <div className={cn(
          "bg-background border rounded-2xl shadow-2xl overflow-hidden flex flex-col",
          isMinimized ? "h-16" : "h-[32rem]"
        )}>
          {/* Header */}
          <div 
            onClick={() => isMinimized && setIsMinimized(false)}
            className={cn(
              "bg-gradient-to-r from-primary to-primary/80 text-primary-foreground p-4 shrink-0",
              isMinimized && "cursor-pointer hover:from-primary/90"
            )}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
                  <Headphones className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold">Live Support</h3>
                  {!isMinimized && (
                    <p className="text-xs text-primary-foreground/80 flex items-center gap-1.5">
                      {isOtherTyping ? (
                        <>
                          <span className="flex gap-0.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                          </span>
                          Support is typing...
                        </>
                      ) : (
                        <>
                          <span className="h-2 w-2 rounded-full bg-emerald-400" />
                          We typically reply instantly
                        </>
                      )}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1">
                {!isMinimized && (
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 text-primary-foreground/80 hover:text-primary-foreground hover:bg-white/10"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsMinimized(true);
                    }}
                  >
                    <Minimize2 className="h-4 w-4" />
                  </Button>
                )}
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-8 w-8 text-primary-foreground/80 hover:text-primary-foreground hover:bg-white/10"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsOpen(false);
                    setIsMinimized(false);
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {!isMinimized && (
            <>
              {/* Messages */}
              <ScrollArea className="flex-1 p-4">
                {loading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="text-center py-12 px-4">
                    <div className="h-20 w-20 rounded-full bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center mx-auto mb-4">
                      <Sparkles className="h-10 w-10 text-primary/50" />
                    </div>
                    <p className="font-semibold text-lg">How can we help?</p>
                    <p className="text-sm text-muted-foreground mt-2">
                      Our support team is online and ready to assist you.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {Object.entries(groupedMessages).map(([dateKey, dayMessages]) => (
                      <div key={dateKey}>
                        {/* Date separator */}
                        <div className="flex items-center gap-3 my-4">
                          <div className="flex-1 h-px bg-border" />
                          <span className="text-xs text-muted-foreground font-medium">
                            {formatDateSeparator(dayMessages[0].created_at)}
                          </span>
                          <div className="flex-1 h-px bg-border" />
                        </div>
                        
                        {/* Messages for this day */}
                        <div className="space-y-2">
                          {dayMessages.map((msg, idx) => {
                            const isMerchant = msg.sender_type === 'merchant';
                            const showAvatar = idx === 0 || dayMessages[idx - 1].sender_type !== msg.sender_type;
                            const isTemp = msg.id.startsWith('temp-');
                            
                            return (
                              <div
                                key={msg.id}
                                className={cn(
                                  "flex gap-2",
                                  isMerchant ? "flex-row-reverse" : "flex-row",
                                  isTemp && "opacity-70"
                                )}
                              >
                                {showAvatar ? (
                                  <Avatar className="h-8 w-8 shrink-0 shadow-sm">
                                    <AvatarFallback className={cn(
                                      "text-xs font-semibold",
                                      isMerchant 
                                        ? "bg-gradient-to-br from-primary to-primary/70 text-primary-foreground" 
                                        : "bg-gradient-to-br from-muted to-muted/70"
                                    )}>
                                      {isMerchant ? 'You' : 'S'}
                                    </AvatarFallback>
                                  </Avatar>
                                ) : (
                                  <div className="w-8 shrink-0" />
                                )}
                                <div
                                  className={cn(
                                    "max-w-[75%] rounded-2xl px-4 py-2.5 shadow-sm",
                                    isMerchant
                                      ? "bg-gradient-to-br from-primary to-primary/90 text-primary-foreground rounded-tr-md"
                                      : "bg-muted rounded-tl-md"
                                  )}
                                >
                                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.message}</p>
                                  <div className={cn(
                                    "flex items-center gap-1 mt-1",
                                    isMerchant ? "justify-end" : "justify-start"
                                  )}>
                                    <span className={cn(
                                      "text-[10px]",
                                      isMerchant ? "text-primary-foreground/60" : "text-muted-foreground"
                                    )}>
                                      {isTemp ? 'Sending...' : formatMessageTime(msg.created_at)}
                                    </span>
                                    {isMerchant && !isTemp && (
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
                          <AvatarFallback className="bg-gradient-to-br from-muted to-muted/70 text-xs font-semibold">S</AvatarFallback>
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
                <div className="flex gap-2">
                  <Input
                    ref={inputRef}
                    placeholder="Type a message..."
                    value={newMessage}
                    onChange={handleInputChange}
                    onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
                    onBlur={stopTyping}
                    disabled={sending}
                    className="flex-1 rounded-full px-4 bg-background border-muted-foreground/20 focus-visible:ring-primary"
                  />
                  <Button 
                    onClick={handleSend} 
                    disabled={!newMessage.trim()}
                    size="icon"
                    className="rounded-full shrink-0 shadow-md"
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
