// Shared Support Chat Hook - Real-time messaging with typing indicators and notifications
import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { RealtimeChannel } from '@supabase/supabase-js';

export interface Message {
  id: string;
  store_id: string;
  sender_id: string;
  sender_type: 'merchant' | 'admin';
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface TypingUser {
  id: string;
  type: 'merchant' | 'admin';
  storeId: string;
}

interface UseSupportChatOptions {
  storeId?: string;
  userId?: string;
  userType: 'merchant' | 'admin';
  onNewMessage?: (msg: Message) => void;
}

export function useSupportChat({ storeId, userId, userType, onNewMessage }: UseSupportChatOptions) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [typingUsers, setTypingUsers] = useState<TypingUser[]>([]);
  const channelRef = useRef<RealtimeChannel | null>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastTypingBroadcastRef = useRef<number>(0);
  const onNewMessageRef = useRef<UseSupportChatOptions['onNewMessage']>(onNewMessage);
  const realtimeStatusRef = useRef<string>('');

  // Keep latest callback without forcing re-subscribe/re-fetch
  useEffect(() => {
    onNewMessageRef.current = onNewMessage;
  }, [onNewMessage]);

  // Ensure we never get stuck in a loading state when prerequisites aren't ready
  useEffect(() => {
    if (!storeId || !userId) {
      setLoading(false);
      setMessages([]);
    }
  }, [storeId, userId]);

  // Request browser notification permission
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // Show browser notification
  const showNotification = useCallback((title: string, body: string) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(title, {
          body,
          icon: '/ecomets-logo.ico',
          tag: 'support-chat',
        });
      } catch (e) {
        console.log('Notification not supported');
      }
    }
  }, []);

  // Fetch messages
  const fetchMessages = useCallback(async () => {
    if (!storeId) {
      setLoading(false);
      setMessages([]);
      return;
    }
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('support_messages')
        .select('*')
        .eq('store_id', storeId)
        .order('created_at', { ascending: true });

      if (!error && data) {
        setMessages(data as Message[]);
      } else {
        setMessages([]);
      }
    } catch (e) {
      console.error('Error fetching messages:', e);
      setMessages([]);
    } finally {
      setLoading(false);
    }
  }, [storeId]);

  // Setup realtime subscription
  useEffect(() => {
    if (!storeId || !userId) return;

    // Always tear down any existing channel first (defensive)
    if (channelRef.current) {
      try {
        supabase.removeChannel(channelRef.current);
      } catch {
        // ignore
      }
      channelRef.current = null;
    }

    fetchMessages();

    // Create presence/broadcast channel for this store's chat
    const channelName = `support-chat-${storeId}`;
    const channel = supabase.channel(channelName, {
      config: {
        presence: { key: userId },
        broadcast: { self: false },
      },
    });

    // Subscribe to database changes for messages
    channel
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'support_messages',
        filter: `store_id=eq.${storeId}`,
      }, (payload) => {
        const newMsg = payload.new as Message;
        
        setMessages(prev => {
          // Skip if we already have this message (by real id)
          if (prev.some(m => m.id === newMsg.id)) return prev;
          
          // Remove any temp messages with the same content from same sender
          // (the optimistic update that matches this message)
          const filtered = prev.filter(m => 
            !(m.id.startsWith('temp-') && 
              m.sender_id === newMsg.sender_id && 
              m.message === newMsg.message)
          );
          
          return [...filtered, newMsg];
        });

        // Notify if message is from other party
        if (newMsg.sender_type !== userType) {
          onNewMessageRef.current?.(newMsg);
          
          // Show browser notification if window not focused
          if (document.hidden) {
            showNotification(
              userType === 'merchant' ? 'Support Message' : `Message from Store`,
              newMsg.message.slice(0, 100)
            );
          }
        }
      })
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'support_messages',
        filter: `store_id=eq.${storeId}`,
      }, (payload) => {
        setMessages(prev => prev.map(m => 
          m.id === payload.new.id ? payload.new as Message : m
        ));
      })
      // Listen for typing broadcasts
      .on('broadcast', { event: 'typing' }, ({ payload }) => {
        if (payload.userId !== userId) {
          setTypingUsers(prev => {
            const exists = prev.some(u => u.id === payload.userId);
            if (!exists) {
              return [...prev, { id: payload.userId, type: payload.type, storeId: payload.storeId }];
            }
            return prev;
          });

          // Remove typing indicator after 3 seconds
          setTimeout(() => {
            setTypingUsers(prev => prev.filter(u => u.id !== payload.userId));
          }, 3000);
        }
      })
      .on('broadcast', { event: 'stop_typing' }, ({ payload }) => {
        setTypingUsers(prev => prev.filter(u => u.id !== payload.userId));
      })
      .subscribe((status, err) => {
        realtimeStatusRef.current = status;
        if (status !== 'SUBSCRIBED') {
          // Helpful for debugging in preview; safe in production
          console.log('[support-chat] realtime status:', status, err);
        }
      });

    channelRef.current = channel;

    return () => {
      // Clean up the specific channel created by this effect
      try {
        supabase.removeChannel(channel);
      } finally {
        if (channelRef.current === channel) {
          channelRef.current = null;
        }
      }
    };
  }, [storeId, userId, userType, fetchMessages, showNotification]);

  // Broadcast typing status (throttled)
  const broadcastTyping = useCallback(() => {
    if (!channelRef.current || !userId || !storeId) return;
    
    const now = Date.now();
    // Throttle to once per 2 seconds
    if (now - lastTypingBroadcastRef.current < 2000) return;
    lastTypingBroadcastRef.current = now;

    channelRef.current.send({
      type: 'broadcast',
      event: 'typing',
      payload: { userId, type: userType, storeId },
    });

    // Clear any existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Stop typing after 3 seconds of inactivity
    typingTimeoutRef.current = setTimeout(() => {
      channelRef.current?.send({
        type: 'broadcast',
        event: 'stop_typing',
        payload: { userId },
      });
    }, 3000);
  }, [userId, userType, storeId]);

  // Stop typing broadcast
  const stopTyping = useCallback(() => {
    if (!channelRef.current || !userId) return;
    
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    channelRef.current.send({
      type: 'broadcast',
      event: 'stop_typing',
      payload: { userId },
    });
  }, [userId]);

  // Send message - optimistic update to prevent freeze
  const sendMessage = useCallback(async (text: string): Promise<boolean> => {
    if (!text.trim() || !storeId || !userId) return false;
    if (sending) return false; // Prevent double-send

    const trimmedText = text.trim();
    const tempId = `temp-${Date.now()}`;
    
    // Optimistic update - add message immediately
    const optimisticMessage: Message = {
      id: tempId,
      store_id: storeId,
      sender_id: userId,
      sender_type: userType,
      message: trimmedText,
      is_read: false,
      created_at: new Date().toISOString(),
    };
    
    setMessages(prev => [...prev, optimisticMessage]);
    setSending(true);
    stopTyping();

    // Send to database in background (non-blocking)
    supabase.from('support_messages').insert({
      store_id: storeId,
      sender_id: userId,
      sender_type: userType,
      message: trimmedText,
    }).then(({ error, data }) => {
      setSending(false);
      if (error) {
        // Remove optimistic message on error
        setMessages(prev => prev.filter(m => m.id !== tempId));
        console.error('Failed to send message:', error);
        return;
      }

      // If Realtime is disabled/misconfigured, the INSERT event won't arrive.
      // Refetch as a fallback to ensure the UI updates.
      if (realtimeStatusRef.current !== 'SUBSCRIBED') {
        fetchMessages();
      }
    });

    return true;
  }, [storeId, userId, userType, sending, stopTyping, fetchMessages]);

  // Mark messages as read
  const markAsRead = useCallback(async () => {
    if (!storeId) return;

    const unreadMessages = messages.filter(
      m => !m.is_read && m.sender_type !== userType
    );

    if (unreadMessages.length === 0) return;

    await supabase
      .from('support_messages')
      .update({ is_read: true })
      .eq('store_id', storeId)
      .eq('sender_type', userType === 'merchant' ? 'admin' : 'merchant')
      .eq('is_read', false);
  }, [storeId, messages, userType]);

  // Get unread count
  const unreadCount = messages.filter(
    m => !m.is_read && m.sender_type !== userType
  ).length;

  // Check if other party is typing
  const isOtherTyping = typingUsers.some(u => u.type !== userType);

  return {
    messages,
    loading,
    sending,
    unreadCount,
    isOtherTyping,
    typingUsers,
    realtimeStatus: realtimeStatusRef.current,
    sendMessage,
    markAsRead,
    broadcastTyping,
    stopTyping,
    refetch: fetchMessages,
  };
}
