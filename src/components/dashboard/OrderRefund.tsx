import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useStore } from '@/hooks/useStore';
import { isLaravelAuthEnabled } from '@/lib/laravelApi';
import { formatLaravelError, laravelPatchOrder } from '@/lib/merchantApi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Loader2, RotateCcw, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';

interface OrderRefundProps {
  orderId: string;
  orderTotal: number;
  refundStatus: string | null;
  refundAmount: number;
  refundReason: string | null;
  refundedAt: string | null;
  onRefundComplete: () => void;
}

const refundStatusColors: Record<string, string> = {
  none: 'bg-muted text-muted-foreground',
  pending: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20',
  partial: 'bg-orange-500/10 text-orange-600 border-orange-500/20',
  full: 'bg-green-500/10 text-green-600 border-green-500/20',
};

export function OrderRefund({
  orderId,
  orderTotal,
  refundStatus,
  refundAmount,
  refundReason,
  refundedAt,
  onRefundComplete,
}: OrderRefundProps) {
  const { store } = useStore();
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [processing, setProcessing] = useState(false);

  const [form, setForm] = useState({
    refund_type: 'full' as 'full' | 'partial',
    amount: orderTotal.toString(),
    reason: '',
  });

  async function handleRefund() {
    if (!form.reason.trim()) {
      toast({ variant: 'destructive', title: 'Please provide a reason for the refund' });
      return;
    }

    const refundAmt = form.refund_type === 'full' ? orderTotal : parseFloat(form.amount);
    if (isNaN(refundAmt) || refundAmt <= 0 || refundAmt > orderTotal) {
      toast({ variant: 'destructive', title: 'Invalid refund amount' });
      return;
    }

    setProcessing(true);

    const status = refundAmt >= orderTotal ? 'full' : 'partial';

    if (isLaravelAuthEnabled()) {
      if (!store) {
        toast({ variant: 'destructive', title: 'Store not loaded' });
        setProcessing(false);
        return;
      }
      try {
        await laravelPatchOrder(store.id, orderId, {
          status: 'refunded',
          status_note: form.reason.trim(),
          refund_status: status,
          refund_amount: refundAmt,
          refund_reason: form.reason.trim(),
          refunded_at: new Date().toISOString(),
        });
        toast({ title: 'Refund processed successfully' });
        setDialogOpen(false);
        onRefundComplete();
      } catch (e) {
        toast({
          variant: 'destructive',
          title: 'Error processing refund',
          description: formatLaravelError(e),
        });
      }
      setProcessing(false);
      return;
    }

    const { error } = await supabase
      .from('orders')
      .update({
        refund_status: status,
        refund_amount: refundAmt,
        refund_reason: form.reason.trim(),
        refunded_at: new Date().toISOString(),
        status: 'refunded',
      })
      .eq('id', orderId);

    if (error) {
      toast({ variant: 'destructive', title: 'Error processing refund', description: error.message });
    } else {
      toast({ title: 'Refund processed successfully' });

      try {
        await supabase.functions.invoke('send-order-email', {
          body: { orderId, type: 'refund', refundAmount: refundAmt, refundReason: form.reason.trim() }
        });
      } catch (emailError) {
        console.error('Failed to send refund email:', emailError);
      }

      setDialogOpen(false);
      onRefundComplete();
    }

    setProcessing(false);
  }

  const currentStatus = refundStatus || 'none';

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <RotateCcw className="h-4 w-4" />
          Refund
        </CardTitle>
        <CardDescription>Process refunds for this order</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Status</span>
          <Badge className={refundStatusColors[currentStatus]}>
            {currentStatus === 'none' ? 'No Refund' : currentStatus.charAt(0).toUpperCase() + currentStatus.slice(1)}
          </Badge>
        </div>

        {refundAmount > 0 && (
          <>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Refunded Amount</span>
              <span className="font-medium">${refundAmount.toFixed(2)}</span>
            </div>
            {refundReason && (
              <div className="space-y-1">
                <span className="text-sm text-muted-foreground">Reason</span>
                <p className="text-sm bg-muted p-2 rounded">{refundReason}</p>
              </div>
            )}
            {refundedAt && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Refunded At</span>
                <span className="text-sm">{format(new Date(refundedAt), 'MMM d, yyyy h:mm a')}</span>
              </div>
            )}
          </>
        )}

        {currentStatus !== 'full' && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="w-full">
                <RotateCcw className="h-4 w-4 mr-2" />
                {currentStatus === 'partial' ? 'Process Additional Refund' : 'Process Refund'}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Process Refund</DialogTitle>
                <DialogDescription>
                  Issue a refund for order total: ${orderTotal.toFixed(2)}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="flex items-center gap-2 p-3 bg-yellow-500/10 text-yellow-600 rounded-lg">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  <p className="text-sm">Refunds must be processed manually with your payment provider.</p>
                </div>

                <div className="space-y-2">
                  <Label>Refund Type</Label>
                  <Select
                    value={form.refund_type}
                    onValueChange={(value: 'full' | 'partial') => {
                      setForm({
                        ...form,
                        refund_type: value,
                        amount: value === 'full' ? orderTotal.toString() : '',
                      });
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="full">Full Refund (${orderTotal.toFixed(2)})</SelectItem>
                      <SelectItem value="partial">Partial Refund</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {form.refund_type === 'partial' && (
                  <div className="space-y-2">
                    <Label>Refund Amount</Label>
                    <Input
                      type="number"
                      step="0.01"
                      max={orderTotal}
                      value={form.amount}
                      onChange={(e) => setForm({ ...form, amount: e.target.value })}
                      placeholder="0.00"
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <Label>Reason for Refund *</Label>
                  <Textarea
                    value={form.reason}
                    onChange={(e) => setForm({ ...form, reason: e.target.value })}
                    placeholder="Customer requested refund due to..."
                    rows={3}
                  />
                </div>

                <Button onClick={handleRefund} disabled={processing} className="w-full">
                  {processing && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  Confirm Refund
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </CardContent>
    </Card>
  );
}
