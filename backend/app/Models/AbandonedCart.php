<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class AbandonedCart extends Model {
    protected $keyType = 'string'; public $incrementing = false;
    protected $fillable = ['store_id','customer_email','customer_name','cart_items','cart_total','currency','reminder_sent_at','reminder_count','recovered_at','order_id','session_id','is_active'];
    protected $casts = ['cart_items'=>'array','cart_total'=>'decimal:2','is_active'=>'boolean','reminder_sent_at'=>'datetime','recovered_at'=>'datetime'];
    public function store() { return $this->belongsTo(Store::class); }
    public function order() { return $this->belongsTo(Order::class); }
}
