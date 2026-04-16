<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class AdminNotification extends Model {
    protected $keyType = 'string'; public $incrementing = false;
    public $timestamps = false;
    protected $fillable = ['type','title','message','store_id','is_read','metadata'];
    protected $casts = ['is_read'=>'boolean','metadata'=>'array','created_at'=>'datetime'];
    public function store() { return $this->belongsTo(Store::class); }
}
