<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class AiUsage extends Model {
    protected $keyType = 'string'; public $incrementing = false;
    protected $fillable = ['store_id','month_year','requests_used','requests_limit'];
    public function store() { return $this->belongsTo(Store::class); }
}
