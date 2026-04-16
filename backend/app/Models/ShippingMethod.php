<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class ShippingMethod extends Model {
    protected $keyType = 'string'; public $incrementing = false;
    protected $fillable = ['store_id','name','description','price','estimated_days_min','estimated_days_max','is_active','sort_order'];
    protected $casts = ['price'=>'decimal:2','is_active'=>'boolean'];
    public function store() { return $this->belongsTo(Store::class); }
}
