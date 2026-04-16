<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class ImportHistory extends Model {
    protected $keyType = 'string'; public $incrementing = false;
    public $timestamps = false;
    protected $fillable = ['store_id','started_at','completed_at','status','total_products','imported','updated','skipped','failed','invalid_rows','product_ids','file_name','options'];
    protected $casts = ['started_at'=>'datetime','completed_at'=>'datetime','product_ids'=>'array','options'=>'array','created_at'=>'datetime'];
    public function store() { return $this->belongsTo(Store::class); }
}
