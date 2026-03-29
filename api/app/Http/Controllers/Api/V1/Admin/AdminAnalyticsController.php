<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Store;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminAnalyticsController extends Controller
{
    /**
     * Lightweight funnel / cohort-style counts (last 30 days).
     */
    public function cohorts(): JsonResponse
    {
        $d30 = now()->subDays(30);

        $ordersByStatus = DB::table('orders')
            ->where('created_at', '>=', $d30)
            ->selectRaw('status, COUNT(*) as order_count')
            ->groupBy('status')
            ->get()
            ->map(fn ($row) => [
                'status' => (string) $row->status,
                'order_count' => (int) $row->order_count,
            ])
            ->values()
            ->all();

        $distinctCustomers = (int) DB::table('orders')
            ->where('created_at', '>=', $d30)
            ->whereNotNull('customer_id')
            ->selectRaw('COUNT(DISTINCT customer_id) as c')
            ->value('c');

        $repeatCustomers = (int) DB::table('orders')
            ->where('created_at', '>=', $d30)
            ->whereNotNull('customer_id')
            ->select('customer_id')
            ->groupBy('customer_id')
            ->havingRaw('COUNT(*) > 1')
            ->get()
            ->count();

        return response()->json([
            'data' => [
                'window_days' => 30,
                'orders_by_status' => $ordersByStatus,
                'distinct_customers_with_orders' => $distinctCustomers,
                'repeat_customers' => $repeatCustomers,
            ],
        ]);
    }

    /**
     * Daily order counts for charting (inclusive window ending today, app timezone).
     */
    public function ordersTimeseries(Request $request): JsonResponse
    {
        $days = (int) $request->query('days', 14);
        $days = max(1, min(90, $days));

        $tz = config('app.timezone');
        $end = now($tz)->endOfDay();
        $start = now($tz)->copy()->subDays($days - 1)->startOfDay();

        $buckets = [];
        for ($i = 0; $i < $days; $i++) {
            $buckets[$start->copy()->addDays($i)->toDateString()] = 0;
        }

        $timestamps = Order::query()
            ->where('created_at', '>=', $start)
            ->where('created_at', '<=', $end)
            ->pluck('created_at');

        foreach ($timestamps as $createdAt) {
            $key = $createdAt->timezone($tz)->toDateString();
            if (array_key_exists($key, $buckets)) {
                $buckets[$key]++;
            }
        }

        $series = collect($buckets)
            ->map(fn (int $count, string $date) => ['date' => $date, 'orders_count' => $count])
            ->values()
            ->all();

        return response()->json([
            'data' => [
                'days' => $days,
                'timezone' => $tz,
                'series' => $series,
            ],
        ]);
    }

    public function summary(): JsonResponse
    {
        $now = now();
        $d7 = $now->copy()->subDays(7);
        $d30 = $now->copy()->subDays(30);

        $revenueRows = Order::query()
            ->where('created_at', '>=', $d30)
            ->select([
                'currency',
                DB::raw('SUM(total) as revenue'),
                DB::raw('COUNT(*) as order_count'),
            ])
            ->groupBy('currency')
            ->get()
            ->map(fn ($row) => [
                'currency' => $row->currency,
                'revenue' => (string) $row->revenue,
                'order_count' => (int) $row->order_count,
            ])
            ->values()
            ->all();

        return response()->json([
            'data' => [
                'stores_count' => Store::query()->count(),
                'users_count' => User::query()->count(),
                'orders_count_total' => Order::query()->count(),
                'orders_count_last_7_days' => Order::query()->where('created_at', '>=', $d7)->count(),
                'orders_count_last_30_days' => Order::query()->where('created_at', '>=', $d30)->count(),
                'revenue_by_currency_last_30_days' => $revenueRows,
                'stores_created_last_30_days' => Store::query()->where('created_at', '>=', $d30)->count(),
                'users_registered_last_30_days' => User::query()->where('created_at', '>=', $d30)->count(),
            ],
        ]);
    }
}
