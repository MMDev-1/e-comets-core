<?php

namespace App\Http\Resources;

use App\Models\CmsPage;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin CmsPage */
class CmsPagePublicSummaryResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'slug' => $this->slug,
            'show_in_footer' => $this->show_in_footer,
            'footer_section' => $this->footer_section,
            'sort_order' => $this->sort_order,
        ];
    }
}
