<?php

namespace App\Jobs;

use App\Models\Product;
use App\Models\Store;
use App\Models\User;
use App\Services\Ai\AiProductContentService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

/**
 * Async entrypoint for AI product copy (mirrors merchant HTTP flow; run with `php artisan queue:work`).
 */
class GenerateProductAiContentJob implements ShouldQueue
{
    use Queueable;

    public int $timeout = 180;

    public function __construct(
        public string $storeId,
        public string $userId,
        public string $type,
        public ?string $productId,
        public ?string $productName,
        public ?string $shortDescription,
        public ?string $category,
    ) {}

    public function handle(AiProductContentService $service): void
    {
        $store = Store::query()->findOrFail($this->storeId);
        $user = User::query()->findOrFail($this->userId);

        $name = $this->productName;
        $short = $this->shortDescription;
        $cat = $this->category;

        if ($this->productId !== null) {
            $product = Product::query()->where('store_id', $store->id)->findOrFail($this->productId);
            $name ??= $product->name;
            $short ??= $product->short_description;
            $cat ??= $product->category?->name;
        }

        if ($name === null || $name === '') {
            return;
        }

        $service->generate($store, $user, $this->type, $name, $short, $cat);
    }
}
