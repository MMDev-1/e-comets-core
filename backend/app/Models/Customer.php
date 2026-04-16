<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Customer extends Model
{
    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'store_id', 'user_id', 'email', 'first_name', 'last_name',
        'phone', 'accepts_marketing', 'total_orders', 'total_spent', 'notes', 'tags',
    ];

    protected $casts = [
        'accepts_marketing' => 'boolean',
        'total_spent'       => 'decimal:2',
        'tags'              => 'array',
    ];

    public function store()
    {
        return $this->belongsTo(Store::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function addresses()
    {
        return $this->hasMany(CustomerAddress::class);
    }

    public function orders()
    {
        return $this->hasMany(Order::class);
    }

    public function wishlists()
    {
        return $this->hasMany(Wishlist::class);
    }

    public function activities()
    {
        return $this->hasMany(CustomerActivity::class);
    }

    public function segments()
    {
        return $this->belongsToMany(CustomerSegment::class, 'customer_segment_assignments', 'customer_id', 'segment_id');
    }

    public function getFullNameAttribute(): string
    {
        return trim("{$this->first_name} {$this->last_name}");
    }
}
