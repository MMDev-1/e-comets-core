<?php

namespace App\Http\Resources;

use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Product */
class ProductResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $allCategoryIds = collect([$this->category_id])
            ->filter()
            ->merge(
                $this->relationLoaded('extraCategories')
                    ? $this->extraCategories->pluck('id')
                    : collect(),
            )
            ->unique()
            ->values()
            ->all();

        return [
            'id' => $this->id,
            'store_id' => $this->store_id,
            'category_id' => $this->category_id,
            'all_category_ids' => $allCategoryIds,
            'name' => $this->name,
            'slug' => $this->slug,
            'description' => $this->description,
            'short_description' => $this->short_description,
            'price' => $this->price,
            'compare_at_price' => $this->compare_at_price,
            'cost_price' => $this->cost_price,
            'sku' => $this->sku,
            'barcode' => $this->barcode,
            'weight' => $this->weight,
            'meta_title' => $this->meta_title,
            'meta_description' => $this->meta_description,
            'quantity' => $this->quantity,
            'low_stock_threshold' => $this->low_stock_threshold,
            'track_quantity' => $this->track_quantity,
            'allow_backorder' => $this->allow_backorder,
            'images' => $this->images,
            'info_sections' => $this->info_sections,
            'is_active' => $this->is_active,
            'is_featured' => $this->is_featured,
            'tags' => $this->tags,
            'seo_keywords' => $this->seo_keywords,
            'countdown_ends_at' => $this->countdown_ends_at,
            'countdown_text' => $this->countdown_text,
            'variants' => ProductVariantResource::collection($this->whenLoaded('variants')),
            'category' => CategoryResource::make($this->whenLoaded('category')),
        ];
    }
}
