<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'store_id', 'customer_id', 'order_number', 'status',
        'subtotal', 'discount_amount', 'shipping_amount', 'tax_amount', 'total',
        'currency', 'shipping_address', 'billing_address', 'notes',
        'stripe_payment_intent_id', 'payment_method', 'shipping_method_id',
        'refund_status', 'refund_amount', 'refund_reason', 'refunded_at',
        'paid_at', 'shipped_at', 'delivered_at', 'canceled_at',
    ];

    protected $casts = [
        'subtotal'         => 'decimal:2',
        'discount_amount'  => 'decimal:2',
        'shipping_amount'  => 'decimal:2',
        'tax_amount'       => 'decimal:2',
        'total'            => 'decimal:2',
        'refund_amount'    => 'decimal:2',
        'shipping_address' => 'array',
        'billing_address'  => 'array',
        'paid_at'          => 'datetime',
        'shipped_at'       => 'datetime',
        'delivered_at'     => 'datetime',
        'canceled_at'      => 'datetime',
        'refunded_at'      => 'datetime',
    ];

    public function store()
    {
        return $this->belongsTo(Store::class);
    }

    public function customer()
    {
        return $this->belongsTo(Customer::class);
    }

    public function items()
    {
        return $this->hasMany(OrderItem::class);
    }

    public function statusHistory()
    {
        return $this->hasMany(OrderStatusHistory::class)->orderBy('created_at', 'desc');
    }

    public function shippingLabels()
    {
        return $this->hasMany(ShippingLabel::class);
    }

    public function shippingMethod()
    {
        return $this->belongsTo(ShippingMethod::class);
    }
}
