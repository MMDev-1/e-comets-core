<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class NewsletterSubscriber extends Model {
    protected $keyType = 'string'; public $incrementing = false;
    protected $fillable = ['store_id','email','is_active','subscribed_at','unsubscribed_at'];
    protected $casts = ['is_active'=>'boolean','subscribed_at'=>'datetime','unsubscribed_at'=>'datetime'];
    public $timestamps = false;
    public function store() { return $this->belongsTo(Store::class); }
}
