<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class PromoBanner extends Model {
    protected $keyType = 'string'; public $incrementing = false;
    protected $fillable = ['store_id','title','subtitle','image_url','link_url','link_text','background_color','text_color','is_active','sort_order','starts_at','ends_at'];
    protected $casts = ['is_active'=>'boolean','starts_at'=>'datetime','ends_at'=>'datetime'];
    public function store() { return $this->belongsTo(Store::class); }
}
