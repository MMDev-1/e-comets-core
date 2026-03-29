<?php

namespace App\Jobs;

use App\Models\ImportHistory;
use App\Models\Store;
use App\Services\Integrations\ShopifyProductImportService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Throwable;

class SyncShopifyProductsJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 1;

    public int $timeout = 600;

    public function __construct(
        public string $storeId,
        public string $importHistoryId,
        public bool $uploadImages = false,
    ) {}

    public function handle(ShopifyProductImportService $importer): void
    {
        $import = ImportHistory::query()->find($this->importHistoryId);
        $store = Store::query()->find($this->storeId);
        if ($import === null || $store === null) {
            return;
        }

        try {
            $importer->run($store, $import, $this->uploadImages);
        } catch (Throwable $e) {
            $import->forceFill([
                'status' => 'failed',
                'completed_at' => now(),
                'options' => array_merge($import->options ?? [], [
                    'error' => $e->getMessage(),
                ]),
            ])->save();

            throw $e;
        }
    }
}
