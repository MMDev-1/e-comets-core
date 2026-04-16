import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { 
  FileText, 
  Download, 
  Loader2,
  TrendingUp,
  DollarSign,
  Users,
  Store,
  ShoppingCart,
  Calendar
} from 'lucide-react';
import { format } from 'date-fns';

interface ReportData {
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  totalStores: number;
  totalProducts: number;
  newStoresThisMonth: number;
  avgOrderValue: number;
  topStores: { name: string; revenue: number; orders: number }[];
}

export function AdminReports() {
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [dateRange, setDateRange] = useState('30');
  const [reportData, setReportData] = useState<ReportData>({
    totalRevenue: 0,
    totalOrders: 0,
    totalCustomers: 0,
    totalStores: 0,
    totalProducts: 0,
    newStoresThisMonth: 0,
    avgOrderValue: 0,
    topStores: [],
  });

  useEffect(() => {
    fetchReportData();
  }, [dateRange]);

  async function fetchReportData() {
    setLoading(true);
    try {
      const data = await api.get<{
        total_revenue: number;
        total_orders: number;
        total_customers: number;
        total_stores: number;
        total_products: number;
        new_stores_this_month: number;
        avg_order_value: number;
        top_stores: { name: string; revenue: number; orders: number }[];
      }>(`/admin/reports?days=${dateRange}`);
      setReportData({
        totalRevenue: data.total_revenue || 0,
        totalOrders: data.total_orders || 0,
        totalCustomers: data.total_customers || 0,
        totalStores: data.total_stores || 0,
        totalProducts: data.total_products || 0,
        newStoresThisMonth: data.new_stores_this_month || 0,
        avgOrderValue: data.avg_order_value || 0,
        topStores: data.top_stores || [],
      });
    } catch (error) {
      console.error('Error fetching report data:', error);
    } finally {
      setLoading(false);
    }
  }

  async function exportReport(type: 'summary' | 'stores' | 'orders') {
    setExporting(true);
    try {
      let csvContent = '';
      const today = format(new Date(), 'yyyy-MM-dd');

      if (type === 'summary') {
        csvContent = `Platform Summary Report - ${today}\n\n`;
        csvContent += `Metric,Value\n`;
        csvContent += `Total Revenue,$${reportData.totalRevenue.toFixed(2)}\n`;
        csvContent += `Total Orders,${reportData.totalOrders}\n`;
        csvContent += `Average Order Value,$${reportData.avgOrderValue.toFixed(2)}\n`;
        csvContent += `Total Customers,${reportData.totalCustomers}\n`;
        csvContent += `Total Stores,${reportData.totalStores}\n`;
        csvContent += `Total Products,${reportData.totalProducts}\n`;
        csvContent += `New Stores This Month,${reportData.newStoresThisMonth}\n`;
      } else if (type === 'stores') {
        const stores = await api.get<any[]>('/admin/stores/export');
        csvContent = `Store Report - ${today}\n\n`;
        csvContent += `Name,Slug,Status,Plan,Created At\n`;
        (stores || []).forEach((store: any) => {
          csvContent += `"${store.name}","${store.slug}","${store.subscription_status}","${store.subscription_plan}","${format(new Date(store.created_at), 'yyyy-MM-dd')}"\n`;
        });
      } else if (type === 'orders') {
        const orders = await api.get<any[]>(`/admin/orders/export?days=${dateRange}`);
        csvContent = `Orders Report - ${today}\n\n`;
        csvContent += `Order Number,Status,Total,Created At\n`;
        (orders || []).forEach((order: any) => {
          csvContent += `"${order.order_number}","${order.status}","$${Number(order.total).toFixed(2)}","${format(new Date(order.created_at), 'yyyy-MM-dd HH:mm')}"\n`;
        });
      }

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${type}-report-${today}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting report:', error);
    } finally {
      setExporting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <FileText className="h-6 w-6 text-muted-foreground" />
            Reports
          </h2>
          <p className="text-muted-foreground">Platform analytics and downloadable reports</p>
        </div>
        <Select value={dateRange} onValueChange={setDateRange}>
          <SelectTrigger className="w-40">
            <Calendar className="h-4 w-4 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7">Last 7 days</SelectItem>
            <SelectItem value="30">Last 30 days</SelectItem>
            <SelectItem value="90">Last 90 days</SelectItem>
            <SelectItem value="365">Last year</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <DollarSign className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">${reportData.totalRevenue.toFixed(2)}</p>
                <p className="text-sm text-muted-foreground">Total Revenue</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <ShoppingCart className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{reportData.totalOrders}</p>
                <p className="text-sm text-muted-foreground">Total Orders</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Store className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{reportData.totalStores}</p>
                <p className="text-sm text-muted-foreground">Active Stores</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{reportData.totalCustomers}</p>
                <p className="text-sm text-muted-foreground">Total Customers</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Export Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="h-5 w-5 text-muted-foreground" />
            Export Reports
          </CardTitle>
          <CardDescription>Download detailed CSV reports for analysis</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="border-dashed">
              <CardContent className="p-4 text-center">
                <TrendingUp className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                <h3 className="font-medium mb-1">Summary Report</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Overview of key platform metrics
                </p>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => exportReport('summary')}
                  disabled={exporting}
                >
                  {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4 mr-2" />}
                  Export CSV
                </Button>
              </CardContent>
            </Card>
            <Card className="border-dashed">
              <CardContent className="p-4 text-center">
                <Store className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                <h3 className="font-medium mb-1">Stores Report</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  All stores with subscription details
                </p>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => exportReport('stores')}
                  disabled={exporting}
                >
                  {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4 mr-2" />}
                  Export CSV
                </Button>
              </CardContent>
            </Card>
            <Card className="border-dashed">
              <CardContent className="p-4 text-center">
                <ShoppingCart className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                <h3 className="font-medium mb-1">Orders Report</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  All orders within selected date range
                </p>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => exportReport('orders')}
                  disabled={exporting}
                >
                  {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4 mr-2" />}
                  Export CSV
                </Button>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>

      {/* Top Stores */}
      <Card>
        <CardHeader>
          <CardTitle>Top Performing Stores</CardTitle>
          <CardDescription>Stores with highest revenue in selected period</CardDescription>
        </CardHeader>
        <CardContent>
          {reportData.topStores.length > 0 ? (
            <div className="space-y-3">
              {reportData.topStores.map((store, index) => (
                <div key={store.name} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Badge variant="outline" className="w-6 h-6 rounded-full flex items-center justify-center p-0">
                      {index + 1}
                    </Badge>
                    <div>
                      <p className="font-medium">{store.name}</p>
                      <p className="text-sm text-muted-foreground">{store.orders} orders</p>
                    </div>
                  </div>
                  <p className="font-semibold text-primary">${store.revenue.toFixed(2)}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">No order data available</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
