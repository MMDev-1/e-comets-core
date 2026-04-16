<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class CustomerActivity extends Model {
    protected $keyType = 'string'; public $incrementing = false;
    public $timestamps = false;
    protected $fillable = ['customer_id','store_id','activity_type','title','description','metadata'];
    protected $casts = ['metadata'=>'array','created_at'=>'datetime'];
    public function customer() { return $this->belongsTo(Customer::class); }
    public function store() { return $this->belongsTo(Store::class); }
}
