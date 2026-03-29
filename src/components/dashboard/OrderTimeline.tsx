import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { isLaravelAuthEnabled } from '@/lib/laravelApi';
import { format } from 'date-fns';
import { 
  CheckCircle2, 
  Clock, 
  Package, 
  Truck, 
  XCircle, 
  RefreshCcw, 
  CircleDot,
  Loader2 
} from 'lucide-react';

interface StatusHistoryItem {
  id: string;
  status: string;
  notes: string | null;
  created_at: string;
}

interface OrderTimelineProps {
  orderId: string;
  /** When set (e.g. Laravel order detail), skip Supabase fetch. */
  initialHistory?: StatusHistoryItem[];
}

const statusConfig: Record<string, { icon: React.ElementType; color: string; label: string }> = {
  pending: { icon: Clock, color: 'text-yellow-500', label: 'Pending' },
  confirmed: { icon: CheckCircle2, color: 'text-blue-500', label: 'Confirmed' },
  processing: { icon: Package, color: 'text-purple-500', label: 'Processing' },
  shipped: { icon: Truck, color: 'text-cyan-500', label: 'Shipped' },
  delivered: { icon: CheckCircle2, color: 'text-green-500', label: 'Delivered' },
  canceled: { icon: XCircle, color: 'text-red-500', label: 'Canceled' },
  refunded: { icon: RefreshCcw, color: 'text-gray-500', label: 'Refunded' },
};

export function OrderTimeline({ orderId, initialHistory }: OrderTimelineProps) {
  const [history, setHistory] = useState<StatusHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (initialHistory !== undefined) {
      setHistory(initialHistory);
      setLoading(false);
      return;
    }
    if (isLaravelAuthEnabled()) {
      setHistory([]);
      setLoading(false);
      return;
    }
    fetchHistory();
  }, [orderId, initialHistory]);

  async function fetchHistory() {
    const { data, error } = await supabase
      .from('order_status_history')
      .select('*')
      .eq('order_id', orderId)
      .order('created_at', { ascending: true });

    if (!error && data) {
      setHistory(data);
    }
    setLoading(false);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-4">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (history.length === 0) {
    return (
      <p className="text-sm text-muted-foreground py-4">No status history available</p>
    );
  }

  return (
    <div className="relative">
      {/* Timeline line */}
      <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-border" />
      
      <div className="space-y-4">
        {history.map((item, index) => {
          const config = statusConfig[item.status] || { 
            icon: CircleDot, 
            color: 'text-muted-foreground', 
            label: item.status 
          };
          const Icon = config.icon;
          const isLast = index === history.length - 1;
          
          return (
            <div key={item.id} className="relative flex gap-4 pl-0">
              <div className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full bg-background border-2 ${isLast ? 'border-primary' : 'border-border'}`}>
                <Icon className={`h-4 w-4 ${config.color}`} />
              </div>
              <div className="flex-1 pb-4">
                <div className="flex items-center gap-2">
                  <span className={`font-medium ${config.color}`}>{config.label}</span>
                  {isLast && (
                    <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                      Current
                    </span>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  {format(new Date(item.created_at), 'MMM d, yyyy h:mm a')}
                </p>
                {item.notes && (
                  <p className="text-sm text-muted-foreground mt-1">{item.notes}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
