<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class CmsPage extends Model {
    protected $keyType = 'string'; public $incrementing = false;
    protected $fillable = ['store_id','title','slug','content','meta_title','meta_description','is_published','show_in_footer','footer_section','sort_order'];
    protected $casts = ['is_published'=>'boolean','show_in_footer'=>'boolean'];
    public function store() { return $this->belongsTo(Store::class); }
}
