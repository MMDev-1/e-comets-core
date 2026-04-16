<?php
namespace App\Jobs;
use App\Models\Store;
use App\Models\AdminNotification;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
class CheckLowStock implements ShouldQueue {
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;
    public function __construct(public string $storeId) {}
    public function handle(): void {
        $store     = Store::find($this->storeId);
        if (!$store) return;
        $lowStock  = $store->products()->where('track_quantity', true)->where('quantity', '<=', 5)->where('quantity', '>', 0)->get(['id','name','quantity']);
        $outOfStock = $store->products()->where('track_quantity', true)->where('quantity', '<=', 0)->get(['id','name']);
        if ($lowStock->isNotEmpty() || $outOfStock->isNotEmpty()) {
            AdminNotification::create(['type'=>'low_stock','title'=>'Low Stock Alert','message'=>"Store {$store->name} has ".($lowStock->count() + $outOfStock->count())." products with low/no stock.",'store_id'=>$this->storeId,'metadata'=>['low_stock'=>$lowStock,'out_of_stock'=>$outOfStock]]);
        }
    }
}
