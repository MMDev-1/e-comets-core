<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class InventoryMovement extends Model {
    protected $keyType = 'string'; public $incrementing = false;
    public $timestamps = false;
    protected $fillable = ['store_id','product_id','variant_id','item_name','item_sku','movement_type','quantity_before','quantity_change','quantity_after','reason','notes','reference','created_by'];
    protected $casts = ['created_at'=>'datetime'];
    public function store() { return $this->belongsTo(Store::class); }
    public function product() { return $this->belongsTo(Product::class); }
    public function variant() { return $this->belongsTo(ProductVariant::class, 'variant_id'); }
    public function creator() { return $this->belongsTo(User::class, 'created_by'); }
}
