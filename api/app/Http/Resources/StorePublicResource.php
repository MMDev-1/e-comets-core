<?php

namespace App\Http\Resources;

use App\Models\Store;
use App\Services\Storefront\HomepageSectionsResolver;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Store */
class StorePublicResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'description' => $this->description,
            'theme' => $this->theme?->value,
            'logo_url' => $this->logo_url,
            'banner_url' => $this->banner_url,
            'primary_color' => $this->primary_color,
            'is_active' => $this->is_active,
            'subscription_status' => $this->subscription_status?->value,
            'trial_ends_at' => $this->trial_ends_at?->toIso8601String(),
            'settings' => $this->settings,
            'homepage_sections' => app(HomepageSectionsResolver::class)->forPublic($this->resource),
        ];
    }
}
