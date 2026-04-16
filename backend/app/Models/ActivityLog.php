<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class ActivityLog extends Model {
    protected $table = 'activity_log';
    protected $keyType = 'string'; public $incrementing = false;
    public $timestamps = false;
    protected $fillable = ['actor_id','actor_role','store_id','action','entity_type','entity_id','metadata','ip_address','user_agent'];
    protected $casts = ['metadata'=>'array','created_at'=>'datetime'];
    public function actor() { return $this->belongsTo(User::class, 'actor_id'); }
    public function store() { return $this->belongsTo(Store::class); }
}
