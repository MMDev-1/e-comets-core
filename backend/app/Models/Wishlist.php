<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class Wishlist extends Model {
    protected $keyType = 'string'; public $incrementing = false;
    public $timestamps = false;
    protected $fillable = ['customer_id','product_id','store_id'];
    protected $casts = ['created_at'=>'datetime'];
    public function customer() { return $this->belongsTo(Customer::class); }
    public function product() { return $this->belongsTo(Product::class); }
    public function store() { return $this->belongsTo(Store::class); }
}
