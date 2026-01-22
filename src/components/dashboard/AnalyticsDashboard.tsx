import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useStore } from '@/hooks/useStore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Progress } from '@/components/ui/progress';
import { 
  BarChart3, TrendingUp, TrendingDown, DollarSign, ShoppingCart, Users, Package, 
  CreditCard, ArrowUpRight, ArrowDownRight, RefreshCw, Calendar, Eye, Target,
  Percent, Clock, Activity, Star, ShoppingBag, Repeat, UserPlus, Download, Filter,
  FileSpreadsheet, FileText, GitCompare, Loader2, AlertCircle, CheckCircle2, 
  XCircle, Truck, ReceiptText
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, Legend, ComposedChart
} from 'recharts';
import { format, subDays, startOfDay, endOfDay, parseISO, differenceInDays } from 'date-fns';
import jsPDF from 'jspdf';
import { cn } from '@/lib/utils';

interface DailyStats {
  date: string;
  revenue: number;
  orders: number;
  customers: number;
}

interface ProductStats {
  name: string;
  quantity: number;
  revenue: number;
  image?: string;
}

interface OrderStatusData {
  name: string;
  value: number;
  color: string;
}

interface CategoryStats {
  name: string;
  revenue: number;
  orders: number;
}

const STATUS_COLORS: Record<string, string> = {
  pending: '#F59E0B',
  confirmed: '#3B82F6',
  processing: '#8B5CF6',
  shipped: '#06B6D4',
  delivered: '#22C55E',
  canceled: '#EF4444',
  refunded: '#6B7280',
};

export function AnalyticsDashboard() {
  const { store } = useStore();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [dateRange, setDateRange] = useState<'7days' | '30days' | '90days' | '12months' | 'custom'>('30days');
  const [customStartDate, setCustomStartDate] = useState<Date | undefined>(subDays(new Date(), 30));
  const [customEndDate, setCustomEndDate] = useState<Date | undefined>(new Date());
  const [compareEnabled, setCompareEnabled] = useState(false);
  
  // Core metrics
  const [stats, setStats] = useState({
    totalRevenue: 0,
    previousRevenue: 0,
    totalOrders: 0,
    previousOrders: 0,
    paidOrders: 0,
    unpaidOrders: 0,
    canceledOrders: 0,
    refundedOrders: 0,
    totalCustomers: 0,
    previousCustomers: 0,
    newCustomers: 0,
    returningCustomers: 0,
    totalProducts: 0,
    activeProducts: 0,
    lowStockProducts: 0,
    avgOrderValue: 0,
    previousAvgOrderValue: 0,
    repeatCustomerRate: 0,
    fulfillmentRate: 0,
    avgFulfillmentTime: 0,
  });
  
  const [dailyStats, setDailyStats] = useState<DailyStats[]>([]);
  const [topProducts, setTopProducts] = useState<ProductStats[]>([]);
  const [ordersByStatus, setOrdersByStatus] = useState<OrderStatusData[]>([]);
  const [categoryStats, setCategoryStats] = useState<CategoryStats[]>([]);
  const [recentOrders, setRecentOrders] = useState<Array<{
    id: string;
    total: number;
    status: string;
    customer_name: string;
    created_at: string;
    items_count: number;
  }>>([]);
  const [hourlyData, setHourlyData] = useState<{ hour: string; orders: number; revenue: number }[]>([]);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [exportingCsv, setExportingCsv] = useState(false);

  useEffect(() => {
    if (store) {
      fetchAnalytics();
    }
  }, [store, dateRange, customStartDate, customEndDate, compareEnabled]);

  // Real-time subscription for orders
  useEffect(() => {
    if (!store) return;

    const channel = supabase
      .channel(`analytics-orders-${store.id}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'orders',
        filter: `store_id=eq.${store.id}`
      }, () => {
        fetchAnalytics();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [store]);

  const getDaysForRange = () => {
    switch (dateRange) {
      case '7days': return 7;
      case '30days': return 30;
      case '90days': return 90;
      case '12months': return 365;
      case 'custom': 
        if (customStartDate && customEndDate) {
          return Math.ceil((customEndDate.getTime() - customStartDate.getTime()) / (1000 * 60 * 60 * 24));
        }
        return 30;
      default: return 30;
    }
  };

  const getDateRange = () => {
    if (dateRange === 'custom' && customStartDate && customEndDate) {
      return { start: customStartDate, end: customEndDate };
    }
    const days = getDaysForRange();
    return { start: subDays(new Date(), days), end: new Date() };
  };

  const getCompareRange = () => {
    const { start, end } = getDateRange();
    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return { start: subDays(start, days), end: subDays(end, days) };
  };

  async function fetchAnalytics() {
    if (!store) return;
    setRefreshing(true);

    const { start: startDate, end: endDate } = getDateRange();
    const { start: previousStartDate, end: previousEndDate } = getCompareRange();
    const days = getDaysForRange();
    
    try {
      // Fetch current period orders with customer info
      const { data: orders } = await supabase
        .from('orders')
        .select('id, total, status, paid_at, created_at, customer_id, shipping_address, delivered_at, shipped_at')
        .eq('store_id', store.id)
        .gte('created_at', startDate.toISOString())
        .lte('created_at', endDate.toISOString())
        .order('created_at', { ascending: false });

      // Fetch previous period orders for comparison
      const { data: previousOrders } = await supabase
        .from('orders')
        .select('id, total, status, paid_at, created_at')
        .eq('store_id', store.id)
        .gte('created_at', previousStartDate.toISOString())
        .lte('created_at', previousEndDate.toISOString());

      // Fetch customers with order count
      const { data: customers, count: totalCustomers } = await supabase
        .from('customers')
        .select('id, created_at, total_orders, total_spent', { count: 'exact' })
        .eq('store_id', store.id);

      // Fetch products with quantity info
      const { data: products, count: totalProducts } = await supabase
        .from('products')
        .select('id, name, quantity, is_active', { count: 'exact' })
        .eq('store_id', store.id);

      const currentOrders = orders || [];
      const prevOrders = previousOrders || [];
      
      // Calculate order metrics
      const activeOrders = currentOrders.filter(o => o.status !== 'canceled' && o.status !== 'refunded');
      const previousActiveOrders = prevOrders.filter(o => o.status !== 'canceled' && o.status !== 'refunded');
      
      const paidOrders = activeOrders.filter(o => o.paid_at !== null);
      const previousPaidOrders = previousActiveOrders.filter(o => o.paid_at !== null);
      const unpaidOrders = activeOrders.filter(o => o.paid_at === null);
      const canceledOrders = currentOrders.filter(o => o.status === 'canceled');
      const refundedOrders = currentOrders.filter(o => o.status === 'refunded');
      const fulfilledOrders = currentOrders.filter(o => o.status === 'delivered' || o.status === 'shipped');
      
      // Calculate revenue
      const totalRevenue = paidOrders.reduce((sum, o) => sum + Number(o.total || 0), 0);
      const previousRevenue = previousPaidOrders.reduce((sum, o) => sum + Number(o.total || 0), 0);
      
      const avgOrderValue = paidOrders.length > 0 ? totalRevenue / paidOrders.length : 0;
      const previousAvgOrderValue = previousPaidOrders.length > 0 ? previousRevenue / previousPaidOrders.length : 0;

      // Customer metrics
      const newCustomers = (customers || []).filter(c => 
        new Date(c.created_at) >= startDate
      ).length;
      const repeatCustomers = (customers || []).filter(c => (c.total_orders || 0) > 1).length;
      const repeatCustomerRate = totalCustomers ? (repeatCustomers / totalCustomers) * 100 : 0;
      const returningCustomers = repeatCustomers;

      // Product metrics
      const activeProducts = (products || []).filter(p => p.is_active).length;
      const lowStockProducts = (products || []).filter(p => (p.quantity || 0) <= 5 && (p.quantity || 0) > 0).length;

      // Fulfillment metrics
      const fulfillmentRate = activeOrders.length > 0 
        ? (fulfilledOrders.length / activeOrders.length) * 100 
        : 0;

      // Calculate average fulfillment time (orders with delivered_at)
      const fulfilledWithTime = fulfilledOrders.filter(o => o.delivered_at);
      const avgFulfillmentTime = fulfilledWithTime.length > 0
        ? fulfilledWithTime.reduce((sum, o) => {
            const created = new Date(o.created_at!);
            const fulfilled = new Date(o.delivered_at!);
            return sum + differenceInDays(fulfilled, created);
          }, 0) / fulfilledWithTime.length
        : 0;

      setStats({
        totalRevenue,
        previousRevenue,
        totalOrders: activeOrders.length,
        previousOrders: previousActiveOrders.length,
        paidOrders: paidOrders.length,
        unpaidOrders: unpaidOrders.length,
        canceledOrders: canceledOrders.length,
        refundedOrders: refundedOrders.length,
        totalCustomers: totalCustomers || 0,
        previousCustomers: (customers || []).filter(c => new Date(c.created_at) < startDate).length,
        newCustomers,
        returningCustomers,
        totalProducts: totalProducts || 0,
        activeProducts,
        lowStockProducts,
        avgOrderValue,
        previousAvgOrderValue,
        repeatCustomerRate,
        fulfillmentRate,
        avgFulfillmentTime,
      });

      // Build daily stats
      const dailyMap = new Map<string, DailyStats>();
      const dateFormat = days <= 30 ? 'MMM d' : 'MMM d';
      
      for (let i = days - 1; i >= 0; i--) {
        const date = format(subDays(new Date(), i), dateFormat);
        dailyMap.set(date, { date, revenue: 0, orders: 0, customers: 0 });
      }

      paidOrders.forEach((order) => {
        const date = format(new Date(order.created_at), dateFormat);
        const existing = dailyMap.get(date);
        if (existing) {
          existing.revenue += Number(order.total || 0);
          existing.orders += 1;
        }
      });

      (customers || []).filter(c => new Date(c.created_at) >= startDate).forEach((customer) => {
        const date = format(new Date(customer.created_at), dateFormat);
        const existing = dailyMap.get(date);
        if (existing) {
          existing.customers += 1;
        }
      });

      // Only show last 14 days for chart readability
      const dailyArray = Array.from(dailyMap.values());
      setDailyStats(days > 30 ? dailyArray.slice(-30) : dailyArray);

      // Orders by status
      const statusCounts = currentOrders.reduce((acc, order) => {
        acc[order.status] = (acc[order.status] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      setOrdersByStatus(
        Object.entries(statusCounts).map(([name, value]) => ({ 
          name, 
          value, 
          color: STATUS_COLORS[name] || '#6B7280' 
        }))
      );

      // Fetch top products from order items
      if (paidOrders.length > 0) {
        const { data: orderItems } = await supabase
          .from('order_items')
          .select('name, quantity, total, order_id')
          .in('order_id', paidOrders.map(o => o.id));

        if (orderItems) {
          const productMap = new Map<string, { quantity: number; revenue: number }>();
          orderItems.forEach((item) => {
            const existing = productMap.get(item.name) || { quantity: 0, revenue: 0 };
            existing.quantity += item.quantity;
            existing.revenue += Number(item.total || 0);
            productMap.set(item.name, existing);
          });

          setTopProducts(
            Array.from(productMap.entries())
              .sort((a, b) => b[1].revenue - a[1].revenue)
              .slice(0, 10)
              .map(([name, data]) => ({ name, ...data }))
          );
        }
      } else {
        setTopProducts([]);
      }

      // Hourly distribution
      const hourlyMap = new Map<number, { orders: number; revenue: number }>();
      for (let h = 0; h < 24; h++) {
        hourlyMap.set(h, { orders: 0, revenue: 0 });
      }
      paidOrders.forEach((order) => {
        const hour = new Date(order.created_at).getHours();
        const existing = hourlyMap.get(hour)!;
        existing.orders += 1;
        existing.revenue += Number(order.total || 0);
      });
      setHourlyData(
        Array.from(hourlyMap.entries()).map(([hour, data]) => ({
          hour: `${hour.toString().padStart(2, '0')}:00`,
          ...data,
        }))
      );

      // Recent orders with customer names
      const recentOrdersData = currentOrders.slice(0, 10).map(order => {
        const shipping = order.shipping_address as { name?: string } | null;
        return {
          id: order.id,
          total: Number(order.total || 0),
          status: order.status,
          customer_name: shipping?.name || 'Guest',
          created_at: order.created_at,
          items_count: 0, // Will be filled below
        };
      });

      // Get items count for recent orders
      if (recentOrdersData.length > 0) {
        const { data: itemsCounts } = await supabase
          .from('order_items')
          .select('order_id, quantity')
          .in('order_id', recentOrdersData.map(o => o.id));

        if (itemsCounts) {
          const countsMap = itemsCounts.reduce((acc, item) => {
            acc[item.order_id] = (acc[item.order_id] || 0) + item.quantity;
            return acc;
          }, {} as Record<string, number>);

          recentOrdersData.forEach(order => {
            order.items_count = countsMap[order.id] || 0;
          });
        }
      }

      setRecentOrders(recentOrdersData);

    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  const generateCSVReport = () => {
    setExportingCsv(true);
    try {
      const rows: string[][] = [];
      
      rows.push(['Analytics Report']);
      rows.push([`Store: ${store?.name || 'Store'}`, `Generated: ${format(new Date(), 'MMMM d, yyyy')}`]);
      rows.push([`Period: Last ${getDaysForRange()} days`]);
      rows.push([]);
      
      rows.push(['KEY METRICS']);
      rows.push(['Metric', 'Value', 'Change vs Previous']);
      rows.push(['Total Revenue', `$${stats.totalRevenue.toFixed(2)}`, `${revenueChange >= 0 ? '+' : ''}${revenueChange.toFixed(1)}%`]);
      rows.push(['Total Orders', stats.totalOrders.toString(), `${ordersChange >= 0 ? '+' : ''}${ordersChange.toFixed(1)}%`]);
      rows.push(['Average Order Value', `$${stats.avgOrderValue.toFixed(2)}`, `${aovChange >= 0 ? '+' : ''}${aovChange.toFixed(1)}%`]);
      rows.push(['Paid Orders', stats.paidOrders.toString(), '']);
      rows.push(['Pending Payment', stats.unpaidOrders.toString(), '']);
      rows.push(['Canceled Orders', stats.canceledOrders.toString(), '']);
      rows.push(['Refunded Orders', stats.refundedOrders.toString(), '']);
      rows.push(['New Customers', stats.newCustomers.toString(), '']);
      rows.push(['Total Customers', stats.totalCustomers.toString(), '']);
      rows.push(['Repeat Customer Rate', `${stats.repeatCustomerRate.toFixed(1)}%`, '']);
      rows.push(['Fulfillment Rate', `${stats.fulfillmentRate.toFixed(1)}%`, '']);
      rows.push([]);
      
      rows.push(['DAILY PERFORMANCE']);
      rows.push(['Date', 'Revenue', 'Orders', 'New Customers']);
      dailyStats.forEach(day => {
        rows.push([day.date, `$${day.revenue.toFixed(2)}`, day.orders.toString(), day.customers.toString()]);
      });
      rows.push([]);
      
      rows.push(['TOP SELLING PRODUCTS']);
      rows.push(['Product', 'Quantity Sold', 'Revenue']);
      topProducts.forEach(product => {
        rows.push([product.name, product.quantity.toString(), `$${product.revenue.toFixed(2)}`]);
      });
      rows.push([]);
      
      rows.push(['ORDER STATUS DISTRIBUTION']);
      rows.push(['Status', 'Count']);
      ordersByStatus.forEach(status => {
        rows.push([status.name, status.value.toString()]);
      });
      
      const csvContent = rows.map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `analytics-report-${format(new Date(), 'yyyy-MM-dd')}.csv`;
      link.click();
    } catch (error) {
      console.error('Error generating CSV:', error);
    } finally {
      setExportingCsv(false);
    }
  };

  const generatePDFReport = async () => {
    setExportingPdf(true);
    
    try {
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const margin = 20;
      let yPos = 20;

      pdf.setFontSize(24);
      pdf.setTextColor(31, 41, 55);
      pdf.text('Analytics Report', margin, yPos);
      yPos += 10;

      pdf.setFontSize(12);
      pdf.setTextColor(107, 114, 128);
      pdf.text(`${store?.name || 'Store'} - ${format(new Date(), 'MMMM d, yyyy')}`, margin, yPos);
      yPos += 5;
      pdf.text(`Period: Last ${getDaysForRange()} days`, margin, yPos);
      yPos += 15;

      pdf.setDrawColor(229, 231, 235);
      pdf.line(margin, yPos, pageWidth - margin, yPos);
      yPos += 15;

      pdf.setFontSize(16);
      pdf.setTextColor(31, 41, 55);
      pdf.text('Key Performance Metrics', margin, yPos);
      yPos += 12;

      pdf.setFontSize(11);
      const metrics = [
        { label: 'Total Revenue', value: `$${stats.totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, change: `${revenueChange >= 0 ? '+' : ''}${revenueChange.toFixed(1)}%` },
        { label: 'Total Orders', value: stats.totalOrders.toString(), change: `${ordersChange >= 0 ? '+' : ''}${ordersChange.toFixed(1)}%` },
        { label: 'Average Order Value', value: `$${stats.avgOrderValue.toFixed(2)}`, change: `${aovChange >= 0 ? '+' : ''}${aovChange.toFixed(1)}%` },
        { label: 'Paid Orders', value: stats.paidOrders.toString(), change: '' },
        { label: 'Pending Payment', value: stats.unpaidOrders.toString(), change: '' },
        { label: 'New Customers', value: stats.newCustomers.toString(), change: '' },
        { label: 'Total Customers', value: stats.totalCustomers.toString(), change: '' },
        { label: 'Repeat Customer Rate', value: `${stats.repeatCustomerRate.toFixed(1)}%`, change: '' },
        { label: 'Fulfillment Rate', value: `${stats.fulfillmentRate.toFixed(1)}%`, change: '' },
      ];

      metrics.forEach((metric, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const x = margin + col * 85;
        const y = yPos + row * 12;
        
        pdf.setTextColor(107, 114, 128);
        pdf.text(metric.label + ':', x, y);
        pdf.setTextColor(31, 41, 55);
        pdf.text(metric.value, x + 50, y);
        if (metric.change) {
          pdf.setTextColor(metric.change.startsWith('+') ? 34 : 239, metric.change.startsWith('+') ? 197 : 68, metric.change.startsWith('+') ? 94 : 68);
          pdf.text(metric.change, x + 80, y);
        }
      });
      yPos += Math.ceil(metrics.length / 2) * 12 + 15;

      pdf.setDrawColor(229, 231, 235);
      pdf.line(margin, yPos, pageWidth - margin, yPos);
      yPos += 15;

      pdf.setFontSize(16);
      pdf.setTextColor(31, 41, 55);
      pdf.text('Top Selling Products', margin, yPos);
      yPos += 12;

      pdf.setFontSize(10);
      topProducts.slice(0, 10).forEach((product, idx) => {
        pdf.setTextColor(31, 41, 55);
        const productName = product.name.length > 40 ? product.name.substring(0, 40) + '...' : product.name;
        pdf.text(`${idx + 1}. ${productName}`, margin, yPos);
        pdf.text(product.quantity.toString(), margin + 100, yPos);
        pdf.text(`$${product.revenue.toFixed(2)}`, margin + 130, yPos);
        yPos += 7;
      });

      yPos = pdf.internal.pageSize.getHeight() - 15;
      pdf.setFontSize(9);
      pdf.setTextColor(156, 163, 175);
      pdf.text(`Generated on ${format(new Date(), 'MMMM d, yyyy \'at\' h:mm a')}`, margin, yPos);
      pdf.text('Powered by E-Comets', pageWidth - margin - 35, yPos);

      pdf.save(`analytics-report-${format(new Date(), 'yyyy-MM-dd')}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
    } finally {
      setExportingPdf(false);
    }
  };

  const calculateChange = (current: number, previous: number) => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return ((current - previous) / previous) * 100;
  };

  const revenueChange = calculateChange(stats.totalRevenue, stats.previousRevenue);
  const ordersChange = calculateChange(stats.totalOrders, stats.previousOrders);
  const aovChange = calculateChange(stats.avgOrderValue, stats.previousAvgOrderValue);

  const getStatusBadge = (status: string) => {
    const configs: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; icon: React.ReactNode }> = {
      pending: { variant: 'secondary', icon: <Clock className="h-3 w-3" /> },
      confirmed: { variant: 'default', icon: <CheckCircle2 className="h-3 w-3" /> },
      processing: { variant: 'default', icon: <Package className="h-3 w-3" /> },
      shipped: { variant: 'default', icon: <Truck className="h-3 w-3" /> },
      delivered: { variant: 'default', icon: <CheckCircle2 className="h-3 w-3" /> },
      canceled: { variant: 'destructive', icon: <XCircle className="h-3 w-3" /> },
      refunded: { variant: 'outline', icon: <ReceiptText className="h-3 w-3" /> },
    };
    const config = configs[status] || { variant: 'secondary' as const, icon: null };
    return (
      <Badge variant={config.variant} className="gap-1 capitalize">
        {config.icon}
        {status}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Analytics Dashboard</h2>
          <p className="text-muted-foreground">Track your store performance and growth metrics</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select value={dateRange} onValueChange={(v) => setDateRange(v as typeof dateRange)}>
            <SelectTrigger className="w-40">
              <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7days">Last 7 days</SelectItem>
              <SelectItem value="30days">Last 30 days</SelectItem>
              <SelectItem value="90days">Last 90 days</SelectItem>
              <SelectItem value="12months">Last 12 months</SelectItem>
              <SelectItem value="custom">Custom range</SelectItem>
            </SelectContent>
          </Select>

          {dateRange === 'custom' && (
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm">
                  {customStartDate && customEndDate 
                    ? `${format(customStartDate, 'MMM d')} - ${format(customEndDate, 'MMM d')}`
                    : 'Select dates'
                  }
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <CalendarComponent
                  mode="range"
                  selected={{ from: customStartDate, to: customEndDate }}
                  onSelect={(range) => {
                    setCustomStartDate(range?.from);
                    setCustomEndDate(range?.to);
                  }}
                  numberOfMonths={2}
                />
              </PopoverContent>
            </Popover>
          )}

          <Button 
            variant={compareEnabled ? "default" : "outline"} 
            size="sm"
            onClick={() => setCompareEnabled(!compareEnabled)}
          >
            <GitCompare className="h-4 w-4 mr-1" />
            Compare
          </Button>

          <Button variant="outline" size="sm" onClick={fetchAnalytics} disabled={refreshing}>
            <RefreshCw className={cn("h-4 w-4", refreshing && 'animate-spin')} />
          </Button>
          
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-1" />
                Export
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-48" align="end">
              <div className="space-y-1">
                <Button 
                  variant="ghost" 
                  className="w-full justify-start" 
                  onClick={generatePDFReport}
                  disabled={exportingPdf}
                >
                  <FileText className="h-4 w-4 mr-2 text-muted-foreground" />
                  {exportingPdf ? 'Exporting...' : 'Export PDF'}
                </Button>
                <Button 
                  variant="ghost" 
                  className="w-full justify-start" 
                  onClick={generateCSVReport}
                  disabled={exportingCsv}
                >
                  <FileSpreadsheet className="h-4 w-4 mr-2 text-muted-foreground" />
                  {exportingCsv ? 'Exporting...' : 'Export CSV'}
                </Button>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            {compareEnabled && (
              <div className="flex items-center gap-1 mt-1">
                {revenueChange >= 0 ? (
                  <ArrowUpRight className="h-3 w-3 text-emerald-600" />
                ) : (
                  <ArrowDownRight className="h-3 w-3 text-red-600" />
                )}
                <span className={`text-xs font-medium ${revenueChange >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                  {Math.abs(revenueChange).toFixed(1)}%
                </span>
                <span className="text-xs text-muted-foreground">vs previous</span>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Orders</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalOrders}</div>
            {compareEnabled && (
              <div className="flex items-center gap-1 mt-1">
                {ordersChange >= 0 ? (
                  <ArrowUpRight className="h-3 w-3 text-emerald-600" />
                ) : (
                  <ArrowDownRight className="h-3 w-3 text-red-600" />
                )}
                <span className={`text-xs font-medium ${ordersChange >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                  {Math.abs(ordersChange).toFixed(1)}%
                </span>
                <span className="text-xs text-muted-foreground">vs previous</span>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Avg. Order Value</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.avgOrderValue.toFixed(2)}</div>
            {compareEnabled && (
              <div className="flex items-center gap-1 mt-1">
                {aovChange >= 0 ? (
                  <ArrowUpRight className="h-3 w-3 text-emerald-600" />
                ) : (
                  <ArrowDownRight className="h-3 w-3 text-red-600" />
                )}
                <span className={`text-xs font-medium ${aovChange >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                  {Math.abs(aovChange).toFixed(1)}%
                </span>
                <span className="text-xs text-muted-foreground">vs previous</span>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">New Customers</CardTitle>
            <UserPlus className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.newCustomers}</div>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs text-muted-foreground">{stats.totalCustomers} total</span>
              <span className="text-xs text-muted-foreground">•</span>
              <span className="text-xs text-muted-foreground">{stats.repeatCustomerRate.toFixed(0)}% repeat</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Secondary Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card className="bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200/50">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">{stats.paidOrders}</p>
                <p className="text-xs text-emerald-600 dark:text-emerald-500">Paid Orders</p>
              </div>
              <CreditCard className="h-5 w-5 text-emerald-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-amber-50 dark:bg-amber-950/20 border-amber-200/50">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-amber-700 dark:text-amber-400">{stats.unpaidOrders}</p>
                <p className="text-xs text-amber-600 dark:text-amber-500">Pending Payment</p>
              </div>
              <Clock className="h-5 w-5 text-amber-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-red-50 dark:bg-red-950/20 border-red-200/50">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-red-700 dark:text-red-400">{stats.canceledOrders}</p>
                <p className="text-xs text-red-600 dark:text-red-500">Canceled</p>
              </div>
              <XCircle className="h-5 w-5 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-blue-50 dark:bg-blue-950/20 border-blue-200/50">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-blue-700 dark:text-blue-400">{stats.fulfillmentRate.toFixed(0)}%</p>
                <p className="text-xs text-blue-600 dark:text-blue-500">Fulfillment Rate</p>
              </div>
              <Truck className="h-5 w-5 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-purple-50 dark:bg-purple-950/20 border-purple-200/50">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-purple-700 dark:text-purple-400">{stats.activeProducts}</p>
                <p className="text-xs text-purple-600 dark:text-purple-500">Active Products</p>
              </div>
              <Package className="h-5 w-5 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <Tabs defaultValue="revenue" className="space-y-4">
        <TabsList className="bg-muted/50">
          <TabsTrigger value="revenue" className="gap-2">
            <DollarSign className="h-4 w-4" />
            Revenue
          </TabsTrigger>
          <TabsTrigger value="orders" className="gap-2">
            <ShoppingCart className="h-4 w-4" />
            Orders
          </TabsTrigger>
          <TabsTrigger value="customers" className="gap-2">
            <Users className="h-4 w-4" />
            Customers
          </TabsTrigger>
          <TabsTrigger value="hourly" className="gap-2">
            <Clock className="h-4 w-4" />
            Peak Hours
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="revenue">
          <Card>
            <CardHeader>
              <CardTitle>Revenue Trend</CardTitle>
              <CardDescription>Daily revenue from paid orders</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dailyStats}>
                    <defs>
                      <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="date" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                    <YAxis className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} tickFormatter={(val) => `$${val}`} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }}
                      labelStyle={{ color: 'hsl(var(--foreground))' }}
                      formatter={(value: number) => [`$${value.toFixed(2)}`, 'Revenue']}
                    />
                    <Area type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="orders">
          <Card>
            <CardHeader>
              <CardTitle>Order Volume</CardTitle>
              <CardDescription>Daily paid orders</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dailyStats}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="date" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                    <YAxis className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }}
                      labelStyle={{ color: 'hsl(var(--foreground))' }}
                    />
                    <Bar dataKey="orders" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="customers">
          <Card>
            <CardHeader>
              <CardTitle>Customer Acquisition</CardTitle>
              <CardDescription>New customer signups over time</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dailyStats}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="date" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                    <YAxis className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }}
                      labelStyle={{ color: 'hsl(var(--foreground))' }}
                    />
                    <Line type="monotone" dataKey="customers" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ fill: 'hsl(var(--primary))' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="hourly">
          <Card>
            <CardHeader>
              <CardTitle>Peak Shopping Hours</CardTitle>
              <CardDescription>When your customers place orders</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={hourlyData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="hour" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                    <YAxis yAxisId="left" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                    <YAxis yAxisId="right" orientation="right" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} tickFormatter={(val) => `$${val}`} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }}
                      labelStyle={{ color: 'hsl(var(--foreground))' }}
                    />
                    <Bar yAxisId="left" dataKey="orders" fill="hsl(var(--muted-foreground))" radius={[4, 4, 0, 0]} name="Orders" />
                    <Line yAxisId="right" type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" strokeWidth={2} name="Revenue" dot={false} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Bottom Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Top Products */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-muted-foreground" />
              Top Selling Products
            </CardTitle>
            <CardDescription>Best performers by revenue</CardDescription>
          </CardHeader>
          <CardContent>
            {topProducts.length === 0 ? (
              <div className="text-center py-8">
                <ShoppingBag className="h-12 w-12 mx-auto text-muted-foreground/40 mb-3" />
                <p className="text-muted-foreground">No sales data yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {topProducts.slice(0, 6).map((product, idx) => {
                  const maxRevenue = topProducts[0]?.revenue || 1;
                  const percentage = (product.revenue / maxRevenue) * 100;
                  return (
                    <div key={idx} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium text-primary">{idx + 1}</span>
                          <span className="font-medium truncate max-w-[250px]">{product.name}</span>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold">${product.revenue.toFixed(2)}</p>
                          <p className="text-xs text-muted-foreground">{product.quantity} sold</p>
                        </div>
                      </div>
                      <Progress value={percentage} className="h-2" />
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Order Status */}
        <Card>
          <CardHeader>
            <CardTitle>Order Status</CardTitle>
            <CardDescription>Current distribution</CardDescription>
          </CardHeader>
          <CardContent>
            {ordersByStatus.length === 0 ? (
              <div className="text-center py-8">
                <ShoppingCart className="h-12 w-12 mx-auto text-muted-foreground/40 mb-3" />
                <p className="text-muted-foreground">No orders yet</p>
              </div>
            ) : (
              <>
                <div className="h-[180px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={ordersByStatus}
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={70}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {ordersByStatus.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-4">
                  {ordersByStatus.map((status) => (
                    <div key={status.name} className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: status.color }} />
                      <span className="text-xs capitalize truncate">{status.name}</span>
                      <span className="text-xs font-medium ml-auto">{status.value}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-muted-foreground" />
            Recent Orders
          </CardTitle>
          <CardDescription>Latest orders in your store</CardDescription>
        </CardHeader>
        <CardContent>
          {recentOrders.length === 0 ? (
            <div className="text-center py-8">
              <ShoppingCart className="h-12 w-12 mx-auto text-muted-foreground/40 mb-3" />
              <p className="text-muted-foreground">No orders yet</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentOrders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-mono text-xs">
                      #{order.id.slice(0, 8)}
                    </TableCell>
                    <TableCell className="font-medium">{order.customer_name}</TableCell>
                    <TableCell>{order.items_count} items</TableCell>
                    <TableCell className="font-semibold">${order.total.toFixed(2)}</TableCell>
                    <TableCell>{getStatusBadge(order.status)}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {format(new Date(order.created_at), 'MMM d, h:mm a')}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
