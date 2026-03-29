<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Order;
use App\Models\Store;
use App\Models\SubscriptionInvoice;
use App\Models\User;
use Illuminate\Http\JsonResponse;

class AdminOverviewController extends Controller
{
    public function show(): JsonResponse
    {
        $today = now()->startOfDay();
        $monthStart = now()->startOfMonth();
        $monthEnd = now()->endOfMonth();

        $stores = Store::query()->select(['id', 'is_active', 'subscription_status', 'created_at'])->get();

        $totalRevenue = (float) Order::query()->sum('total');
        $monthlyRevenue = (float) Order::query()->whereBetween('created_at', [$monthStart, $monthEnd])->sum('total');
        $totalOrders = Order::query()->count();
        $newOrdersToday = Order::query()->where('created_at', '>=', $today)->count();

        $usersCount = User::query()->count();
        $newUsersToday = User::query()->where('created_at', '>=', $today)->count();
        $newStoresToday = $stores->filter(fn ($s) => $s->created_at >= $today)->count();

        $pendingInvoices = SubscriptionInvoice::query()
            ->whereNotNull('payment_reference')
            ->whereIn('status', ['pending', 'submitted', 'pending_verification', 'awaiting_verification'])
            ->with('store:id,name')
            ->orderByDesc('created_at')
            ->limit(6)
            ->get();

        $pendingInvoicesCount = SubscriptionInvoice::query()
            ->whereNotNull('payment_reference')
            ->where('status', 'pending')
            ->count();

        $recentActivity = ActivityLog::query()
            ->orderByDesc('created_at')
            ->limit(5)
            ->get(['id', 'action', 'entity_type', 'created_at']);

        return response()->json([
            'data' => [
                'stores_count'          => $stores->count(),
                'active_stores_count'   => $stores->where('is_active', true)->count(),
                'users_count'           => $usersCount,
                'new_users_today'       => $newUsersToday,
                'new_stores_today'      => $newStoresToday,
                'total_orders'          => $totalOrders,
                'new_orders_today'      => $newOrdersToday,
                'total_revenue'         => round($totalRevenue, 2),
                'monthly_revenue'       => round($monthlyRevenue, 2),
                'active_subscriptions'  => $stores->where('subscription_status', 'active')->count(),
                'trial_subscriptions'   => $stores->where('subscription_status', 'trial')->count(),
                'pending_invoices_count' => $pendingInvoicesCount,
                'recent_activity'       => $recentActivity->map(fn ($a) => [
                    'id'          => $a->id,
                    'action'      => $a->action,
                    'entity_type' => $a->entity_type,
                    'created_at'  => $a->created_at?->toISOString(),
                ]),
                'pending_invoices'      => $pendingInvoices->map(fn ($inv) => [
                    'id'                => $inv->id,
                    'invoice_number'    => $inv->invoice_number,
                    'amount'            => (float) $inv->amount,
                    'status'            => $inv->status,
                    'payment_reference' => $inv->payment_reference,
                    'created_at'        => $inv->created_at?->toISOString(),
                    'store_id'          => $inv->store_id,
                    'store_name'        => $inv->store?->name ?? 'Unknown Store',
                ]),
            ],
        ]);
    }
}
