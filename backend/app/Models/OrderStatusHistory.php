<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class OrderStatusHistory extends Model {
    protected $keyType = 'string'; public $incrementing = false; public $timestamps = false;
    protected $fillable = ['order_id','status','notes','created_by'];
    protected $casts = ['created_at'=>'datetime'];
    public function order() { return $this->belongsTo(Order::class); }
    public function creator() { return $this->belongsTo(User::class, 'created_by'); }
}
