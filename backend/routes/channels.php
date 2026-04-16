<?php

use Illuminate\Support\Facades\Broadcast;
use App\Models\Store;

/*
|--------------------------------------------------------------------------
| Broadcast Channels (Laravel Reverb)
|--------------------------------------------------------------------------
*/

// Default presence channel for user notifications
Broadcast::channel('App.Models.User.{id}', function ($user, $id) {
    return (int) $user->id === (int) $id;
});

// Support chat per store — accessible to the store owner (merchant) and any admin
Broadcast::channel('support.{storeId}', function ($user, $storeId) {
    // Admin can subscribe to any store's support channel
    if ($user->hasRole('admin')) {
        return true;
    }

    // Merchant can only subscribe to their own store
    $store = Store::where('id', $storeId)->first();
    return $store && $store->owner_id === $user->id;
});

// Admin notifications — admin only
Broadcast::channel('admin.notifications', function ($user) {
    return $user->hasRole('admin');
});

// Merchant-specific notifications per store
Broadcast::channel('merchant.{storeId}', function ($user, $storeId) {
    $store = Store::where('id', $storeId)->first();
    return $store && ($store->owner_id === $user->id || $user->hasRole('admin'));
});
