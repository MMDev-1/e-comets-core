<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class OrderItem extends Model {
    protected $keyType = 'string'; public $incrementing = false; public $timestamps = false;
    protected $fillable = ['order_id','product_id','variant_id','name','sku','quantity','unit_price','total'];
    protected $casts = ['unit_price'=>'decimal:2','total'=>'decimal:2'];
    public function order() { return $this->belongsTo(Order::class); }
    public function product() { return $this->belongsTo(Product::class); }
    public function variant() { return $this->belongsTo(ProductVariant::class, 'variant_id'); }
}
