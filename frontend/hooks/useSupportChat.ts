'use client';

// Shared Support Chat Hook — Real-time messaging via Laravel Reverb (laravel-echo + pusher-js)
import { useState, useEffect, useCallback, useRef } from 'react';
import { api } from '@/lib/api';
import { getEchoInstance } from '@/lib/echo';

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
  const channelRef = useRef<ReturnType<typeof getEchoInstance>['channel'] | null>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTypingBroadcastRef = useRef<number>(0);
  const onNewMessageRef = useRef(onNewMessage);

  useEffect(() => {
    onNewMessageRef.current = onNewMessage;
  }, [onNewMessage]);

  useEffect(() => {
    if (!storeId || !userId) {
      setLoading(false);
      setMessages([]);
    }
  }, [storeId, userId]);

  // Request notification permission
  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  const showNotification = useCallback((title: string, body: string) => {
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      try { new Notification(title, { body, icon: '/favicon.ico', tag: 'support-chat' }); } catch { /* ignore */ }
    }
  }, []);

  const fetchMessages = useCallback(async () => {
    if (!storeId) { setMessages([]); return; }
    setLoading(true);
    try {
      const baseUrl = userType === 'admin'
        ? `/admin/support/${storeId}`
        : '/dashboard/support';
      const data = await api.get<Message[]>(baseUrl);
      setMessages(Array.isArray(data) ? data : []);
    } catch { setMessages([]); }
    finally { setLoading(false); }
  }, [storeId, userType]);

  // Subscribe to Reverb channel
  useEffect(() => {
    if (!storeId || !userId) return;

    fetchMessages();

    const echo = getEchoInstance();
    if (!echo) return;

    const channel = echo.channel(`support.${storeId}`);
    channelRef.current = channel as unknown as typeof channelRef.current;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (channel as any)
      .listen('.new-message', (data: unknown) => {
        const newMsg = data as Message;
        setMessages(prev => {
          if (prev.some(m => m.id === newMsg.id)) return prev;
          const filtered = prev.filter(m =>
            !(m.id.startsWith('temp-') && m.sender_id === newMsg.sender_id && m.message === newMsg.message)
          );
          return [...filtered, newMsg];
        });

        if (newMsg.sender_type !== userType) {
          onNewMessageRef.current?.(newMsg);
          if (typeof document !== 'undefined' && document.hidden) {
            showNotification(
              userType === 'merchant' ? 'Support Message' : 'Message from Store',
              newMsg.message.slice(0, 100),
            );
          }
        }
      })
      .listenForWhisper('typing', (data: unknown) => {
        const payload = data as { userId: string; type: 'merchant' | 'admin'; storeId: string };
        if (payload.userId !== userId) {
          setTypingUsers(prev => {
            if (prev.some(u => u.id === payload.userId)) return prev;
            return [...prev, { id: payload.userId, type: payload.type, storeId: payload.storeId }];
          });
          setTimeout(() => setTypingUsers(prev => prev.filter(u => u.id !== payload.userId)), 3000);
        }
      })
      .listenForWhisper('stop-typing', (data: unknown) => {
        const payload = data as { userId: string };
        setTypingUsers(prev => prev.filter(u => u.id !== payload.userId));
      });

    return () => {
      echo.leaveChannel(`support.${storeId}`);
      channelRef.current = null;
    };
  }, [storeId, userId, userType, fetchMessages, showNotification]);

  const broadcastTyping = useCallback(() => {
    if (!channelRef.current || !userId || !storeId) return;
    const now = Date.now();
    if (now - lastTypingBroadcastRef.current < 2000) return;
    lastTypingBroadcastRef.current = now;

    (channelRef.current as unknown as { whisper: (event: string, data: unknown) => void })
      .whisper('typing', { userId, type: userType, storeId });

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      (channelRef.current as unknown as { whisper: (event: string, data: unknown) => void } | null)
        ?.whisper('stop-typing', { userId });
    }, 3000);
  }, [userId, userType, storeId]);

  const stopTyping = useCallback(() => {
    if (!channelRef.current || !userId) return;
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    (channelRef.current as unknown as { whisper: (event: string, data: unknown) => void })
      .whisper('stop-typing', { userId });
  }, [userId]);

  const sendMessage = useCallback(async (text: string): Promise<boolean> => {
    if (!text.trim() || !storeId || !userId || sending) return false;

    const trimmedText = text.trim();
    const tempId = `temp-${Date.now()}`;

    const optimisticMessage: Message = {
      id: tempId, store_id: storeId, sender_id: userId,
      sender_type: userType, message: trimmedText, is_read: false,
      created_at: new Date().toISOString(),
    };

    setMessages(prev => [...prev, optimisticMessage]);
    setSending(true);
    stopTyping();

    try {
      const endpoint = userType === 'admin'
        ? `/admin/support/${storeId}/reply`
        : '/dashboard/support';
      await api.post(endpoint, { message: trimmedText });
      setSending(false);
      return true;
    } catch {
      setMessages(prev => prev.filter(m => m.id !== tempId));
      setSending(false);
      return false;
    }
  }, [storeId, userId, userType, sending, stopTyping]);

  const markAsRead = useCallback(async () => {
    if (!storeId) return;
    const unread = messages.filter(m => !m.is_read && m.sender_type !== userType);
    if (!unread.length) return;
    try {
      await api.put(`/dashboard/support/${storeId}/read`);
      setMessages(prev => prev.map(m =>
        !m.is_read && m.sender_type !== userType ? { ...m, is_read: true } : m
      ));
    } catch { /* ignore */ }
  }, [storeId, messages, userType]);

  const unreadCount = messages.filter(m => !m.is_read && m.sender_type !== userType).length;
  const isOtherTyping = typingUsers.some(u => u.type !== userType);

  return {
    messages, loading, sending, unreadCount, isOtherTyping, typingUsers,
    sendMessage, markAsRead, broadcastTyping, stopTyping, refetch: fetchMessages,
  };
}
