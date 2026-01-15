import jsPDF from 'jspdf';
import { Button } from '@/components/ui/button';
import { FileDown } from 'lucide-react';
import { format } from 'date-fns';

interface OrderItem {
  name: string;
  quantity: number;
  unit_price: number;
  total: number;
  sku: string | null;
}

interface Order {
  id: string;
  order_number: string;
  status: string;
  subtotal: number;
  discount_amount: number;
  shipping_amount: number;
  tax_amount: number;
  total: number;
  currency: string;
  created_at: string;
  shipping_address: unknown;
  billing_address: unknown;
  customer: {
    first_name: string | null;
    last_name: string | null;
    email: string;
    phone: string | null;
  } | null;
}

interface OrderInvoiceProps {
  order: Order;
  orderItems: OrderItem[];
  storeName: string;
}

export function OrderInvoice({ order, orderItems, storeName }: OrderInvoiceProps) {
  const formatAddress = (address: unknown): string[] => {
    if (!address || typeof address !== 'object') return [];
    const addr = address as Record<string, unknown>;
    return [
      addr.first_name && addr.last_name ? `${addr.first_name} ${addr.last_name}` : '',
      addr.address_line1 as string || '',
      addr.address_line2 as string || '',
      [addr.city, addr.state, addr.postal_code].filter(Boolean).join(', '),
      addr.country as string || ''
    ].filter(Boolean);
  };

  const generatePDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    let y = 20;

    // Header
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text(storeName, 20, y);
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100);
    doc.text('INVOICE', pageWidth - 20, y, { align: 'right' });
    
    y += 15;
    doc.setFontSize(10);
    doc.text(`Invoice #: ${order.order_number}`, pageWidth - 20, y, { align: 'right' });
    y += 5;
    doc.text(`Date: ${format(new Date(order.created_at), 'MMM d, yyyy')}`, pageWidth - 20, y, { align: 'right' });
    
    // Divider
    y += 10;
    doc.setDrawColor(200);
    doc.line(20, y, pageWidth - 20, y);
    y += 15;

    // Customer & Shipping Info
    doc.setTextColor(0);
    doc.setFont('helvetica', 'bold');
    doc.text('Bill To:', 20, y);
    doc.text('Ship To:', 110, y);
    y += 7;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);

    // Bill To
    if (order.customer) {
      doc.text(`${order.customer.first_name || ''} ${order.customer.last_name || ''}`.trim() || 'Guest', 20, y);
      y += 5;
      doc.text(order.customer.email, 20, y);
      if (order.customer.phone) {
        y += 5;
        doc.text(order.customer.phone, 20, y);
      }
    }

    // Ship To
    let shipY = y - (order.customer?.phone ? 10 : 5);
    const shippingLines = formatAddress(order.shipping_address);
    shippingLines.forEach((line) => {
      doc.text(line, 110, shipY);
      shipY += 5;
    });

    y = Math.max(y, shipY) + 15;

    // Items Table Header
    doc.setFillColor(245, 245, 245);
    doc.rect(20, y - 5, pageWidth - 40, 10, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text('Item', 22, y);
    doc.text('Qty', 120, y, { align: 'center' });
    doc.text('Price', 145, y, { align: 'right' });
    doc.text('Total', pageWidth - 22, y, { align: 'right' });
    y += 10;

    // Items
    doc.setFont('helvetica', 'normal');
    orderItems.forEach((item) => {
      doc.text(item.name.substring(0, 40), 22, y);
      doc.text(item.quantity.toString(), 120, y, { align: 'center' });
      doc.text(`$${item.unit_price.toFixed(2)}`, 145, y, { align: 'right' });
      doc.text(`$${item.total.toFixed(2)}`, pageWidth - 22, y, { align: 'right' });
      y += 7;
    });

    // Divider
    y += 5;
    doc.line(100, y, pageWidth - 20, y);
    y += 10;

    // Totals
    const totalsX = 140;
    doc.text('Subtotal:', totalsX, y);
    doc.text(`$${order.subtotal.toFixed(2)}`, pageWidth - 22, y, { align: 'right' });
    y += 6;

    if (order.discount_amount > 0) {
      doc.text('Discount:', totalsX, y);
      doc.setTextColor(34, 139, 34);
      doc.text(`-$${order.discount_amount.toFixed(2)}`, pageWidth - 22, y, { align: 'right' });
      doc.setTextColor(0);
      y += 6;
    }

    doc.text('Shipping:', totalsX, y);
    doc.text(`$${order.shipping_amount.toFixed(2)}`, pageWidth - 22, y, { align: 'right' });
    y += 6;

    doc.text('Tax:', totalsX, y);
    doc.text(`$${order.tax_amount.toFixed(2)}`, pageWidth - 22, y, { align: 'right' });
    y += 8;

    // Total
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('Total:', totalsX, y);
    doc.text(`$${order.total.toFixed(2)}`, pageWidth - 22, y, { align: 'right' });

    // Footer
    y = doc.internal.pageSize.getHeight() - 20;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(130);
    doc.text('Thank you for your order!', pageWidth / 2, y, { align: 'center' });
    doc.text(`Generated on ${format(new Date(), 'MMM d, yyyy h:mm a')}`, pageWidth / 2, y + 5, { align: 'center' });

    // Save
    doc.save(`invoice-${order.order_number}.pdf`);
  };

  return (
    <Button onClick={generatePDF} variant="outline" size="sm">
      <FileDown className="h-4 w-4 mr-2" />
      Download Invoice
    </Button>
  );
}
