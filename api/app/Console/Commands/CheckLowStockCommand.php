<?php

namespace App\Console\Commands;

use App\Mail\LowStockDigestMail;
use App\Models\Product;
use App\Models\Store;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Mail;

class CheckLowStockCommand extends Command
{
    protected $signature = 'ecomets:check-low-stock';

    protected $description = 'Email store owners when tracked products are at or below low_stock_threshold';

    public function handle(): int
    {
        $stores = Store::query()
            ->where('is_active', true)
            ->with('owner')
            ->get();

        foreach ($stores as $store) {
            $products = Product::query()
                ->where('store_id', $store->id)
                ->where('track_quantity', true)
                ->whereNotNull('low_stock_threshold')
                ->whereColumn('quantity', '<=', 'low_stock_threshold')
                ->orderBy('name')
                ->get();

            if ($products->isEmpty()) {
                continue;
            }

            $email = $store->owner?->email;
            if ($email === null || $email === '') {
                continue;
            }

            Mail::to($email)->send(new LowStockDigestMail($store, $products));
        }

        return self::SUCCESS;
    }
}
