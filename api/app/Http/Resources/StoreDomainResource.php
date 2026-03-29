<?php

namespace App\Http\Resources;

use App\Models\StoreDomain;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin StoreDomain
 */
class StoreDomainResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'domain' => $this->domain,
            'status' => $this->status,
            'ssl_status' => $this->ssl_status,
            'ssl_provisioned' => (bool) $this->ssl_provisioned,
            'cloudflare_hostname_id' => $this->cloudflare_hostname_id,
            'verification_txt_host' => $this->verification_txt_name,
            'verification_txt_value' => $this->verification_txt_value,
            'verified_at' => $this->verified_at?->toIso8601String(),
        ];
    }
}
