<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // Product-Category many-to-many
        Schema::create('product_categories', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->uuid('product_id');
            $table->foreign('product_id')->references('id')->on('products')->onDelete('cascade');
            $table->uuid('category_id');
            $table->foreign('category_id')->references('id')->on('categories')->onDelete('cascade');
            $table->timestamp('created_at')->default(DB::raw('now()'));

            $table->unique(['product_id', 'category_id']);
            $table->index('product_id');
            $table->index('category_id');
        });

        // Product labels
        Schema::create('product_labels', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->uuid('store_id');
            $table->foreign('store_id')->references('id')->on('stores')->onDelete('cascade');
            $table->string('name');
            $table->string('color')->default('#ef4444');
            $table->string('background_color')->default('#fef2f2');
            $table->string('image_url')->nullable();
            // label_type: color, image
            $table->string('label_type')->default('color');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // Product-Label assignments
        Schema::create('product_label_assignments', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->uuid('product_id');
            $table->foreign('product_id')->references('id')->on('products')->onDelete('cascade');
            $table->uuid('label_id');
            $table->foreign('label_id')->references('id')->on('product_labels')->onDelete('cascade');
            $table->timestamp('created_at')->default(DB::raw('now()'));

            $table->unique(['product_id', 'label_id']);
            $table->index('product_id');
        });

        // Related / upsell / crosssell products
        Schema::create('related_products', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->uuid('product_id');
            $table->foreign('product_id')->references('id')->on('products')->onDelete('cascade');
            $table->uuid('related_product_id');
            $table->foreign('related_product_id')->references('id')->on('products')->onDelete('cascade');
            // relation_type: similar, upsell, crosssell
            $table->string('relation_type')->default('similar');
            $table->integer('sort_order')->default(0);
            $table->timestamp('created_at')->default(DB::raw('now()'));

            $table->unique(['product_id', 'related_product_id']);
            $table->index('product_id');
        });

        // Catalog price rules
        Schema::create('catalog_price_rules', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->uuid('store_id');
            $table->foreign('store_id')->references('id')->on('stores')->onDelete('cascade');
            $table->string('name');
            $table->text('description')->nullable();
            // discount_type: percentage, fixed
            $table->string('discount_type');
            $table->decimal('discount_value', 10, 2);
            // applies_to: all, category, product
            $table->string('applies_to');
            $table->json('category_ids')->default('[]');
            $table->json('product_ids')->default('[]');
            $table->integer('min_quantity')->default(1);
            $table->integer('priority')->default(0);
            $table->timestamp('starts_at')->nullable();
            $table->timestamp('ends_at')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index('store_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('catalog_price_rules');
        Schema::dropIfExists('related_products');
        Schema::dropIfExists('product_label_assignments');
        Schema::dropIfExists('product_labels');
        Schema::dropIfExists('product_categories');
    }
};
