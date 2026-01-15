import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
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
import { Loader2, Tag, Truck, ExternalLink, Printer, Plus } from 'lucide-react';
import { format } from 'date-fns';
import jsPDF from 'jspdf';

interface ShippingLabelProps {
  orderId: string;
  orderNumber: string;
  shippingAddress: unknown;
  storeName: string;
}

interface ShippingLabel {
  id: string;
  carrier: string;
  tracking_number: string | null;
  label_url: string | null;
  weight: number | null;
  dimensions: Record<string, unknown> | null;
  created_at: string;
}

const carriers = [
  { value: 'fedex', label: 'FedEx' },
  { value: 'ups', label: 'UPS' },
  { value: 'usps', label: 'USPS' },
  { value: 'dhl', label: 'DHL' },
  { value: 'aramex', label: 'Aramex' },
  { value: 'other', label: 'Other' },
];

export function ShippingLabel({ orderId, orderNumber, shippingAddress, storeName }: ShippingLabelProps) {
  const { toast } = useToast();
  const [labels, setLabels] = useState<ShippingLabel[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [creating, setCreating] = useState(false);

  const [form, setForm] = useState({
    carrier: 'fedex',
    tracking_number: '',
    weight: '',
    length: '',
    width: '',
    height: '',
  });

  useEffect(() => {
    fetchLabels();
  }, [orderId]);

  async function fetchLabels() {
    const { data, error } = await supabase
      .from('shipping_labels')
      .select('*')
      .eq('order_id', orderId)
      .order('created_at', { ascending: false });

    if (error) {
      toast({ variant: 'destructive', title: 'Error loading shipping labels' });
    } else {
      setLabels((data || []) as ShippingLabel[]);
    }
    setLoading(false);
  }

  async function handleCreate() {
    if (!form.carrier) {
      toast({ variant: 'destructive', title: 'Please select a carrier' });
      return;
    }

    setCreating(true);

    const dimensions = (form.length || form.width || form.height)
      ? {
          length: parseFloat(form.length) || undefined,
          width: parseFloat(form.width) || undefined,
          height: parseFloat(form.height) || undefined,
        }
      : null;

    const { error } = await supabase.from('shipping_labels').insert({
      order_id: orderId,
      carrier: form.carrier,
      tracking_number: form.tracking_number.trim() || null,
      weight: form.weight ? parseFloat(form.weight) : null,
      dimensions,
    });

    if (error) {
      toast({ variant: 'destructive', title: 'Error creating shipping label', description: error.message });
    } else {
      toast({ title: 'Shipping label created' });
      
      // Send shipping notification email if tracking number provided
      if (form.tracking_number.trim()) {
        try {
          await supabase.functions.invoke('send-order-email', {
            body: { 
              orderId, 
              type: 'shipping_label', 
              trackingNumber: form.tracking_number.trim(),
              carrier: form.carrier 
            }
          });
        } catch (emailError) {
          console.error('Failed to send shipping email:', emailError);
        }
      }
      
      setDialogOpen(false);
      setForm({ carrier: 'fedex', tracking_number: '', weight: '', length: '', width: '', height: '' });
      fetchLabels();
    }

    setCreating(false);
  }

  function generateLabelPDF(label: ShippingLabel) {
    const doc = new jsPDF();
    const addr = shippingAddress as Record<string, unknown> | null;

    // Header
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text('SHIPPING LABEL', 105, 20, { align: 'center' });

    doc.setLineWidth(0.5);
    doc.line(20, 30, 190, 30);

    // From
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('FROM:', 20, 45);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.text(storeName, 20, 52);

    // To
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('TO:', 20, 70);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);

    let y = 77;
    if (addr) {
      if (addr.firstName || addr.lastName) {
        doc.text(`${addr.firstName || ''} ${addr.lastName || ''}`.trim(), 20, y);
        y += 7;
      }
      if (addr.address) {
        doc.text(String(addr.address), 20, y);
        y += 7;
      }
      if (addr.city || addr.state || addr.zipCode) {
        doc.text(`${addr.city || ''}, ${addr.state || ''} ${addr.zipCode || ''}`.trim(), 20, y);
        y += 7;
      }
      if (addr.country) {
        doc.text(String(addr.country), 20, y);
        y += 7;
      }
    }

    doc.line(20, y + 5, 190, y + 5);

    // Carrier & Tracking
    y += 20;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text(`Carrier: ${label.carrier.toUpperCase()}`, 20, y);

    if (label.tracking_number) {
      y += 12;
      doc.setFontSize(12);
      doc.text('Tracking Number:', 20, y);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(16);
      y += 10;
      doc.text(label.tracking_number, 20, y);
    }

    // Order Info
    y += 20;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text(`Order: ${orderNumber}`, 20, y);

    if (label.weight) {
      y += 10;
      doc.setFont('helvetica', 'normal');
      doc.text(`Weight: ${label.weight} kg`, 20, y);
    }

    if (label.dimensions) {
      y += 10;
      const dim = label.dimensions;
      doc.text(`Dimensions: ${dim.length || '-'} x ${dim.width || '-'} x ${dim.height || '-'} cm`, 20, y);
    }

    // Footer
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Generated: ${format(new Date(), 'MMM d, yyyy h:mm a')}`, 20, 280);

    doc.save(`shipping-label-${orderNumber}.pdf`);
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Tag className="h-4 w-4" />
          Shipping Labels
        </CardTitle>
        <CardDescription>Create and manage shipping labels for this order</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {labels.length > 0 ? (
          <div className="space-y-3">
            {labels.map((label) => (
              <div key={label.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <Truck className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">{carriers.find(c => c.value === label.carrier)?.label || label.carrier}</p>
                    {label.tracking_number && (
                      <p className="text-sm text-muted-foreground">Tracking: {label.tracking_number}</p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      Created {format(new Date(label.created_at), 'MMM d, yyyy')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {label.tracking_number && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        const trackingUrl = getTrackingUrl(label.carrier, label.tracking_number!);
                        if (trackingUrl) window.open(trackingUrl, '_blank');
                      }}
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  )}
                  <Button variant="ghost" size="icon" onClick={() => generateLabelPDF(label)}>
                    <Printer className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-muted-foreground py-4">No shipping labels created yet</p>
        )}

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" className="w-full">
              <Plus className="h-4 w-4 mr-2" />
              Create Shipping Label
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Shipping Label</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Carrier *</Label>
                <Select value={form.carrier} onValueChange={(value) => setForm({ ...form, carrier: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {carriers.map((carrier) => (
                      <SelectItem key={carrier.value} value={carrier.value}>
                        {carrier.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Tracking Number</Label>
                <Input
                  value={form.tracking_number}
                  onChange={(e) => setForm({ ...form, tracking_number: e.target.value })}
                  placeholder="Enter tracking number"
                />
              </div>

              <div className="space-y-2">
                <Label>Weight (kg)</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={form.weight}
                  onChange={(e) => setForm({ ...form, weight: e.target.value })}
                  placeholder="0.0"
                />
              </div>

              <div className="space-y-2">
                <Label>Dimensions (cm)</Label>
                <div className="grid grid-cols-3 gap-2">
                  <Input
                    type="number"
                    value={form.length}
                    onChange={(e) => setForm({ ...form, length: e.target.value })}
                    placeholder="Length"
                  />
                  <Input
                    type="number"
                    value={form.width}
                    onChange={(e) => setForm({ ...form, width: e.target.value })}
                    placeholder="Width"
                  />
                  <Input
                    type="number"
                    value={form.height}
                    onChange={(e) => setForm({ ...form, height: e.target.value })}
                    placeholder="Height"
                  />
                </div>
              </div>

              <Button onClick={handleCreate} disabled={creating} className="w-full">
                {creating && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Create Label
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}

function getTrackingUrl(carrier: string, trackingNumber: string): string | null {
  const urls: Record<string, string> = {
    fedex: `https://www.fedex.com/apps/fedextrack/?tracknumbers=${trackingNumber}`,
    ups: `https://www.ups.com/track?tracknum=${trackingNumber}`,
    usps: `https://tools.usps.com/go/TrackConfirmAction?tLabels=${trackingNumber}`,
    dhl: `https://www.dhl.com/en/express/tracking.html?AWB=${trackingNumber}`,
    aramex: `https://www.aramex.com/track/results?ShipmentNumber=${trackingNumber}`,
  };
  return urls[carrier] || null;
}
