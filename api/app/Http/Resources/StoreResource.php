<?php

namespace App\Http\Resources;

use App\Models\Store;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Store */
class StoreResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'owner_id' => $this->owner_id,
            'name' => $this->name,
            'slug' => $this->slug,
            'description' => $this->description,
            'theme' => $this->theme?->value,
            'logo_url' => $this->logo_url,
            'banner_url' => $this->banner_url,
            'primary_color' => $this->primary_color,
            'is_active' => $this->is_active,
            'subscription_status' => $this->subscription_status?->value,
            'subscription_plan' => $this->subscription_plan?->value,
            'trial_ends_at' => $this->trial_ends_at,
            'settings' => $this->settings,
            'subdomain' => $this->subdomain,
            'custom_domain' => $this->custom_domain,
            'domain_verified' => $this->domain_verified,
            'shopify_connected' => $this->resource->hasShopifyIntegration(),
            'abandoned_cart_enabled' => $this->abandoned_cart_enabled,
            'abandoned_cart_delay_hours' => $this->abandoned_cart_delay_hours,
            'abandoned_cart_max_reminders' => $this->abandoned_cart_max_reminders,
            'abandoned_cart_email_subject' => $this->abandoned_cart_email_subject,
            'abandoned_cart_email_content' => $this->abandoned_cart_email_content,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
