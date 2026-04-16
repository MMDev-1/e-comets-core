<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class DiscountCode extends Model {
    protected $keyType = 'string'; public $incrementing = false;
    protected $fillable = ['store_id','code','description','discount_type','discount_value','minimum_order','max_uses','used_count','starts_at','ends_at','is_active'];
    protected $casts = ['discount_value'=>'decimal:2','minimum_order'=>'decimal:2','starts_at'=>'datetime','ends_at'=>'datetime','is_active'=>'boolean'];
    public function store() { return $this->belongsTo(Store::class); }
}
