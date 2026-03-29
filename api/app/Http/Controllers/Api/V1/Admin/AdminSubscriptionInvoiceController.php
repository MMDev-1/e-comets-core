<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\AdminPatchSubscriptionInvoiceRequest;
use App\Http\Requests\Admin\AdminStoreSubscriptionInvoiceRequest;
use App\Http\Resources\AdminSubscriptionInvoiceResource;
use App\Models\SubscriptionInvoice;
use App\Services\Platform\PlatformAuditLogger;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Str;

class AdminSubscriptionInvoiceController extends Controller
{
    public function __construct(
        private readonly PlatformAuditLogger $audit,
    ) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        $query = SubscriptionInvoice::query()
            ->with('store:id,name,slug')
            ->orderByDesc('due_date');

        if ($request->filled('store_id')) {
            $query->where('store_id', $request->string('store_id'));
        }

        $rows = $query->paginate($request->integer('per_page', 25));

        return AdminSubscriptionInvoiceResource::collection($rows);
    }

    public function show(SubscriptionInvoice $subscriptionInvoice): JsonResponse
    {
        $subscriptionInvoice->load('store:id,name,slug');

        return AdminSubscriptionInvoiceResource::make($subscriptionInvoice)->response();
    }

    public function store(AdminStoreSubscriptionInvoiceRequest $request): JsonResponse
    {
        $v = $request->validated();
        $number = $v['invoice_number'] ?? 'SUB-'.strtoupper(Str::random(8));
        while (SubscriptionInvoice::query()->where('invoice_number', $number)->exists()) {
            $number = 'SUB-'.strtoupper(Str::random(8));
        }

        $invoice = SubscriptionInvoice::query()->create([
            'store_id' => $v['store_id'],
            'invoice_number' => $number,
            'amount' => $v['amount'] ?? null,
            'currency' => strtoupper($v['currency']),
            'status' => $v['status'] ?? 'draft',
            'period_start' => Carbon::parse($v['period_start']),
            'period_end' => Carbon::parse($v['period_end']),
            'due_date' => Carbon::parse($v['due_date']),
            'notes' => $v['notes'] ?? null,
        ]);

        $this->audit->log(
            $request->user(),
            'admin.subscription_invoice.created',
            SubscriptionInvoice::class,
            (string) $invoice->id,
            ['store_id' => $invoice->store_id, 'invoice_number' => $invoice->invoice_number]
        );

        $invoice->load('store:id,name,slug');

        return AdminSubscriptionInvoiceResource::make($invoice)->response()->setStatusCode(201);
    }

    public function update(AdminPatchSubscriptionInvoiceRequest $request, SubscriptionInvoice $subscriptionInvoice): JsonResponse
    {
        $patch = $request->validated();
        if (isset($patch['currency'])) {
            $patch['currency'] = strtoupper($patch['currency']);
        }
        foreach (['period_start', 'period_end', 'due_date', 'paid_at'] as $d) {
            if (array_key_exists($d, $patch) && $patch[$d] !== null) {
                $patch[$d] = Carbon::parse($patch[$d]);
            }
        }

        $subscriptionInvoice->update($patch);

        $this->audit->log(
            $request->user(),
            'admin.subscription_invoice.updated',
            SubscriptionInvoice::class,
            (string) $subscriptionInvoice->id,
            array_keys($patch)
        );

        $subscriptionInvoice->load('store:id,name,slug');

        return AdminSubscriptionInvoiceResource::make($subscriptionInvoice->fresh())->response();
    }
}
