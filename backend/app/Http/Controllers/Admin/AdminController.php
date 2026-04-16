<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Store;
use App\Models\Order;
use App\Models\AdminNotification;
use App\Jobs\SendAdminBroadcast;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class AdminController extends Controller
{
    /** GET /api/admin/users */
    public function getUsers(Request $request): JsonResponse
    {
        $query = User::with('roles')->select('id', 'name', 'email', 'created_at');

        if ($request->filled('search')) {
            $q = $request->query('search');
            $query->where(fn($q2) => $q2->where('name', 'like', "%{$q}%")->orWhere('email', 'like', "%{$q}%"));
        }
        if ($request->filled('role')) {
            $query->whereHas('roles', fn($q) => $q->where('role', $request->query('role')));
        }

        return response()->json($query->orderBy('created_at', 'desc')->paginate(50));
    }

    /** DELETE /api/admin/users/{id} */
    public function deleteUser(Request $request, int $id): JsonResponse
    {
        $target = User::findOrFail($id);
        if ($target->id === $request->user()->id) {
            return response()->json(['message' => 'Cannot delete your own account.'], 422);
        }
        $target->delete();
        return response()->json(['message' => 'User deleted.']);
    }

    /** GET /api/admin/merchants */
    public function getMerchants(): JsonResponse
    {
        $merchants = User::whereHas('roles', fn($q) => $q->where('role', 'merchant'))
            ->with(['stores' => fn($q) => $q->select('id', 'name', 'slug', 'subscription_plan', 'subscription_status', 'is_active', 'created_at', 'owner_id')])
            ->select('id', 'name', 'email', 'created_at')
            ->orderBy('created_at', 'desc')
            ->paginate(50);

        return response()->json($merchants);
    }

    /** GET /api/admin/stores */
    public function getStores(Request $request): JsonResponse
    {
        $query = Store::with('owner:id,name,email');

        if ($request->filled('search')) {
            $q = $request->query('search');
            $query->where('name', 'like', "%{$q}%");
        }
        if ($request->filled('status')) {
            $query->where('subscription_status', $request->query('status'));
        }
        if ($request->filled('plan')) {
            $query->where('subscription_plan', $request->query('plan'));
        }

        return response()->json($query->orderBy('created_at', 'desc')->paginate(50));
    }

    /** PUT /api/admin/stores/{id} */
    public function updateStore(Request $request, string $id): JsonResponse
    {
        $store = Store::findOrFail($id);
        $validated = $request->validate([
            'is_active'           => 'nullable|boolean',
            'subscription_status' => 'nullable|in:trial,active,past_due,canceled,paused',
            'subscription_plan'   => 'nullable|in:starter,grow,business,enterprise',
        ]);
        $store->update($validated);
        return response()->json($store->fresh());
    }

    /** DELETE /api/admin/stores/{id} */
    public function deleteStore(string $id): JsonResponse
    {
        Store::findOrFail($id)->delete();
        return response()->json(['message' => 'Store deleted.']);
    }

    /** GET /api/admin/analytics */
    public function getAnalytics(): JsonResponse
    {
        $totalStores     = Store::count();
        $activeStores    = Store::where('subscription_status', 'active')->count();
        $trialStores     = Store::where('subscription_status', 'trial')->count();
        $totalMerchants  = User::whereHas('roles', fn($q) => $q->where('role', 'merchant'))->count();
        $totalOrders     = Order::count();
        $totalRevenue    = Order::whereNotIn('status', ['canceled', 'refunded'])->sum('total');

        $storesByPlan = Store::selectRaw('subscription_plan, COUNT(*) as count')
            ->groupBy('subscription_plan')
            ->pluck('count', 'subscription_plan');

        $revenueByMonth = DB::table('orders')
            ->whereNotIn('status', ['canceled', 'refunded'])
            ->selectRaw("TO_CHAR(created_at, 'YYYY-MM') as month, SUM(total) as revenue, COUNT(*) as orders")
            ->groupBy('month')
            ->orderBy('month', 'desc')
            ->limit(12)
            ->get();

        return response()->json(compact(
            'totalStores', 'activeStores', 'trialStores', 'totalMerchants',
            'totalOrders', 'totalRevenue', 'storesByPlan', 'revenueByMonth'
        ));
    }

    /** GET /api/admin/notifications */
    public function getNotifications(): JsonResponse
    {
        $notifications = AdminNotification::with('store:id,name,slug')
            ->orderBy('created_at', 'desc')
            ->paginate(50);
        return response()->json($notifications);
    }

    /** PUT /api/admin/notifications/{id}/read */
    public function markNotificationRead(string $id): JsonResponse
    {
        AdminNotification::findOrFail($id)->update(['is_read' => true]);
        return response()->json(['message' => 'Marked as read.']);
    }

    /** POST /api/admin/broadcast */
    public function sendBroadcast(Request $request): JsonResponse
    {
        $v = $request->validate(['subject' => 'required|string', 'content' => 'required|string', 'target' => 'nullable|in:all,merchants']);
        SendAdminBroadcast::dispatch($v['subject'], $v['content'], $v['target'] ?? 'all');
        return response()->json(['message' => 'Broadcast queued.']);
    }

    /** GET /api/admin/ai-usage */
    public function getAiUsage(): JsonResponse
    {
        $usage = DB::table('ai_usage')
            ->join('stores', 'stores.id', '=', 'ai_usage.store_id')
            ->where('ai_usage.month_year', now()->format('Y-m'))
            ->select('stores.name', 'stores.id', 'ai_usage.requests_used', 'ai_usage.requests_limit', 'ai_usage.month_year')
            ->orderByDesc('ai_usage.requests_used')
            ->paginate(50);
        return response()->json($usage);
    }

    /** GET /api/admin/invoices */
    public function getInvoices(Request $request): JsonResponse
    {
        $query = \App\Models\SubscriptionInvoice::with('store:id,name');
        if ($request->filled('status')) {
            $query->where('status', $request->query('status'));
        }
        return response()->json($query->orderBy('created_at', 'desc')->paginate(50));
    }

    /** PUT /api/admin/invoices/{id} */
    public function updateInvoice(Request $request, string $id): JsonResponse
    {
        $inv = \App\Models\SubscriptionInvoice::findOrFail($id);
        $validated = $request->validate(['status' => 'required|in:pending,paid,overdue,canceled', 'notes' => 'nullable|string']);
        if ($validated['status'] === 'paid') {
            $validated['paid_at'] = now();
            // Activate the store
            $inv->store?->update(['subscription_status' => 'active']);
        }
        $inv->update($validated);
        return response()->json($inv->fresh());
    }
}
