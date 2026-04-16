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
import { api } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { Bell, DollarSign, Check, Clock, X, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { useRouter } from 'next/navigation';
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
  const router = useRouter();
  const { toast } = useToast();
  const [notifications, setNotifications] = useState<PaymentNotification[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = useCallback(async () => {
    try {
      const invoices = await api.get<any[]>('/admin/notifications');

      if (invoices && invoices.length > 0) {
        const readIds = JSON.parse(localStorage.getItem('admin-read-notifications') || '[]');

        setNotifications(invoices.map((inv: any) => ({
          id: inv.id,
          store_id: inv.store_id,
          store_name: inv.store_name || 'Unknown Store',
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
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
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

  // Real-time updates handled by polling or Laravel Echo (channel subscriptions removed)
  useEffect(() => {
    const interval = setInterval(() => {
      fetchNotifications();
    }, 30000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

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
    router.push('/admin/subscriptions');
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
                router.push('/admin/subscriptions');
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
