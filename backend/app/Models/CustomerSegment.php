<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class CustomerSegment extends Model {
    protected $keyType = 'string'; public $incrementing = false;
    protected $fillable = ['store_id','name','description','color','conditions','is_auto','customer_count'];
    protected $casts = ['conditions'=>'array','is_auto'=>'boolean'];
    public function store() { return $this->belongsTo(Store::class); }
    public function customers() { return $this->belongsToMany(Customer::class,'customer_segment_assignments','segment_id','customer_id'); }
}
