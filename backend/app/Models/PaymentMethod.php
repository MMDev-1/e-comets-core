<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class PaymentMethod extends Model {
    protected $keyType = 'string'; public $incrementing = false;
    protected $fillable = ['store_id','type','name','instructions','is_active','sort_order'];
    protected $casts = ['is_active'=>'boolean'];
    public function store() { return $this->belongsTo(Store::class); }
}
