<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class ThemeVersion extends Model {
    protected $keyType = 'string'; public $incrementing = false;
    public $timestamps = false;
    protected $fillable = ['store_id','version_number','name','config','published_at','published_by','notes'];
    protected $casts = ['config'=>'array','published_at'=>'datetime','created_at'=>'datetime'];
    public function store() { return $this->belongsTo(Store::class); }
    public function publisher() { return $this->belongsTo(User::class, 'published_by'); }
}
