<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class ShippingLabel extends Model {
    protected $keyType = 'string'; public $incrementing = false; public $timestamps = false;
    protected $fillable = ['order_id','carrier','tracking_number','label_url','weight','dimensions'];
    protected $casts = ['dimensions'=>'array','created_at'=>'datetime'];
    public function order() { return $this->belongsTo(Order::class); }
}
