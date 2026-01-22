// Admin Notification Bell - Real-time payment verification alerts
import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Bell, DollarSign, Check, Clock, X, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';

interface PaymentNotification {
  id: string;
  store_id: string;
  store_name: string;
  invoice_number: string;
  amount: number;
  payment_reference: string;
  payment_method: string;
  created_at: string;
  is_read: boolean;
}

export function AdminNotificationBell() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [notifications, setNotifications] = useState<PaymentNotification[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = useCallback(async () => {
    // Fetch pending payments with references (awaiting verification)
    const { data: invoices } = await supabase
      .from('subscription_invoices')
      .select('id, store_id, invoice_number, amount, payment_reference, payment_method, created_at')
      .eq('status', 'pending')
      .not('payment_reference', 'is', null)
      .order('created_at', { ascending: false })
      .limit(20);

    if (invoices && invoices.length > 0) {
      const storeIds = [...new Set(invoices.map(i => i.store_id))];
      const { data: stores } = await supabase
        .from('stores')
        .select('id, name')
        .in('id', storeIds);

      const storeMap = new Map(stores?.map(s => [s.id, s.name]) || []);

      // Get read status from localStorage
      const readIds = JSON.parse(localStorage.getItem('admin-read-notifications') || '[]');

      setNotifications(invoices.map(inv => ({
        id: inv.id,
        store_id: inv.store_id,
        store_name: storeMap.get(inv.store_id) || 'Unknown Store',
        invoice_number: inv.invoice_number,
        amount: inv.amount,
        payment_reference: inv.payment_reference,
        payment_method: inv.payment_method,
        created_at: inv.created_at,
        is_read: readIds.includes(inv.id),
      })));
    } else {
      setNotifications([]);
    }
    setLoading(false);
  }, []);

  // Request browser notification permission
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // Initial fetch
  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Real-time subscription for new payments
  useEffect(() => {
    const channel = supabase
      .channel('admin-payment-notifications')
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'subscription_invoices',
      }, (payload) => {
        const updated = payload.new as any;
        // If payment_reference was just added
        if (updated.payment_reference && updated.status === 'pending') {
          fetchNotifications();
          
          // Show browser notification
          if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('New Payment Verification', {
              body: `Invoice ${updated.invoice_number} - $${updated.amount} awaiting verification`,
              icon: '/favicon-192x192.png',
              tag: 'payment-verification',
            });
          }

          // Show toast
          toast({
            title: 'Payment Verification Required',
            description: `New payment submitted for invoice ${updated.invoice_number}`,
          });
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchNotifications, toast]);

  const markAsRead = (id: string) => {
    const readIds = JSON.parse(localStorage.getItem('admin-read-notifications') || '[]');
    if (!readIds.includes(id)) {
      readIds.push(id);
      localStorage.setItem('admin-read-notifications', JSON.stringify(readIds));
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
    }
  };

  const markAllAsRead = () => {
    const allIds = notifications.map(n => n.id);
    localStorage.setItem('admin-read-notifications', JSON.stringify(allIds));
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
  };

  const handleViewPayment = (notification: PaymentNotification) => {
    markAsRead(notification.id);
    setOpen(false);
    navigate('/admin/subscriptions');
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge 
              variant="destructive" 
              className="absolute -top-1 -right-1 h-5 min-w-5 px-1 text-[10px] animate-pulse"
            >
              {unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-96 p-0" align="end">
        <div className="p-4 border-b">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Payment Verifications</h3>
            {unreadCount > 0 && (
              <Button variant="ghost" size="sm" className="text-xs h-7" onClick={markAllAsRead}>
                Mark all read
              </Button>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Payments awaiting your verification
          </p>
        </div>

        <ScrollArea className="h-[350px]">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 px-4">
              <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-3">
                <Check className="h-8 w-8 text-muted-foreground" />
              </div>
              <p className="font-medium">All caught up!</p>
              <p className="text-sm text-muted-foreground text-center mt-1">
                No pending payment verifications
              </p>
            </div>
          ) : (
            <div className="divide-y">
              {notifications.map((notification) => (
                <button
                  key={notification.id}
                  onClick={() => handleViewPayment(notification)}
                  className={cn(
                    "w-full p-4 text-left transition-colors hover:bg-muted/50",
                    !notification.is_read && "bg-primary/5"
                  )}
                >
                  <div className="flex items-start gap-3">
                    <div className={cn(
                      "p-2 rounded-lg shrink-0",
                      notification.is_read ? "bg-muted" : "bg-amber-100 dark:bg-amber-900/30"
                    )}>
                      <DollarSign className={cn(
                        "h-4 w-4",
                        notification.is_read ? "text-muted-foreground" : "text-amber-600"
                      )} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className={cn(
                          "font-medium text-sm truncate",
                          !notification.is_read && "font-semibold"
                        )}>
                          {notification.store_name}
                        </span>
                        {!notification.is_read && (
                          <span className="h-2 w-2 rounded-full bg-primary shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {notification.invoice_number} • ${notification.amount}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="text-[10px] h-5">
                          {notification.payment_method === 'whish_transfer' ? 'Whish' : 'OMT'}
                        </Badge>
                        <span className="text-[10px] text-muted-foreground font-mono">
                          Ref: {notification.payment_reference}
                        </span>
                      </div>
                      <p className="text-[10px] text-muted-foreground mt-1 flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
                      </p>
                    </div>
                    <ExternalLink className="h-4 w-4 text-muted-foreground shrink-0" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </ScrollArea>

        {notifications.length > 0 && (
          <div className="p-3 border-t">
            <Button 
              variant="outline" 
              className="w-full text-sm"
              onClick={() => {
                setOpen(false);
                navigate('/admin/subscriptions');
              }}
            >
              View All Payments
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
