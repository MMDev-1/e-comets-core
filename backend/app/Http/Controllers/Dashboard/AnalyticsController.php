<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Controllers\Controller;
use App\Models\Store;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class AnalyticsController extends Controller
{
    /** GET /api/dashboard/analytics */
    public function index(Request $request): JsonResponse
    {
        $store = $request->user()->stores()->firstOrFail();

        $period    = $request->query('period', '30d');
        $startDate = $this->getStartDate($period);

        // Revenue & order stats
        $orderStats = DB::table('orders')
            ->where('store_id', $store->id)
            ->where('created_at', '>=', $startDate)
            ->whereNotIn('status', ['canceled', 'refunded'])
            ->selectRaw('
                COUNT(*) as total_orders,
                COALESCE(SUM(total), 0) as total_revenue,
                COALESCE(AVG(total), 0) as avg_order_value
            ')
            ->first();

        // New customers
        $newCustomers = $store->customers()
            ->where('created_at', '>=', $startDate)
            ->count();

        // Product count
        $totalProducts = $store->products()->where('is_active', true)->count();

        // Low stock count
        $lowStockCount = $store->products()
            ->where('track_quantity', true)
            ->where('quantity', '<=', 5)
            ->where('quantity', '>', 0)
            ->count();

        // Revenue by day
        $revenueByDay = DB::table('orders')
            ->where('store_id', $store->id)
            ->where('created_at', '>=', $startDate)
            ->whereNotIn('status', ['canceled', 'refunded'])
            ->selectRaw("DATE(created_at) as date, COALESCE(SUM(total), 0) as revenue, COUNT(*) as orders")
            ->groupBy('date')
            ->orderBy('date')
            ->get();

        // Top products
        $topProducts = DB::table('order_items')
            ->join('orders', 'orders.id', '=', 'order_items.order_id')
            ->join('products', 'products.id', '=', 'order_items.product_id')
            ->where('orders.store_id', $store->id)
            ->where('orders.created_at', '>=', $startDate)
            ->whereNotIn('orders.status', ['canceled', 'refunded'])
            ->selectRaw('products.id, products.name, products.images, SUM(order_items.quantity) as units_sold, SUM(order_items.total) as revenue')
            ->groupBy('products.id', 'products.name', 'products.images')
            ->orderByDesc('revenue')
            ->limit(5)
            ->get();

        // Orders by status
        $ordersByStatus = $store->orders()
            ->where('created_at', '>=', $startDate)
            ->selectRaw('status, COUNT(*) as count')
            ->groupBy('status')
            ->pluck('count', 'status');

        return response()->json([
            'summary' => [
                'total_orders'     => $orderStats->total_orders,
                'total_revenue'    => round($orderStats->total_revenue, 2),
                'avg_order_value'  => round($orderStats->avg_order_value, 2),
                'new_customers'    => $newCustomers,
                'total_products'   => $totalProducts,
                'low_stock_count'  => $lowStockCount,
            ],
            'revenue_by_day'   => $revenueByDay,
            'top_products'     => $topProducts,
            'orders_by_status' => $ordersByStatus,
            'period'           => $period,
        ]);
    }

    private function getStartDate(string $period): string
    {
        return match ($period) {
            '7d'  => now()->subDays(7)->toDateString(),
            '30d' => now()->subDays(30)->toDateString(),
            '90d' => now()->subDays(90)->toDateString(),
            '1y'  => now()->subYear()->toDateString(),
            default => now()->subDays(30)->toDateString(),
        };
    }
}
