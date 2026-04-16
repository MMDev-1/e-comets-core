<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class SupportMessage extends Model {
    protected $keyType = 'string'; public $incrementing = false;
    public $timestamps = false;
    protected $fillable = ['store_id','sender_id','sender_type','message','is_read'];
    protected $casts = ['is_read'=>'boolean','created_at'=>'datetime'];
    public function store() { return $this->belongsTo(Store::class); }
    public function sender() { return $this->belongsTo(User::class, 'sender_id'); }
}
