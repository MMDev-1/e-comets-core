<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class SubscriptionInvoice extends Model {
    protected $keyType = 'string'; public $incrementing = false;
    protected $fillable = ['store_id','invoice_number','amount','currency','status','payment_method','payment_reference','period_start','period_end','due_date','paid_at','notes'];
    protected $casts = ['amount'=>'decimal:2','period_start'=>'datetime','period_end'=>'datetime','due_date'=>'datetime','paid_at'=>'datetime'];
    public function store() { return $this->belongsTo(Store::class); }
}
