<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('stores', function (Blueprint $table) {
            $table->string('shopify_shop_domain')->nullable()->after('redirect_to_custom_domain');
            $table->text('shopify_access_token')->nullable();
        });

        Schema::table('products', function (Blueprint $table) {
            $table->unsignedBigInteger('shopify_product_id')->nullable()->after('store_id');
            $table->unique(['store_id', 'shopify_product_id']);
        });
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->dropUnique(['store_id', 'shopify_product_id']);
            $table->dropColumn('shopify_product_id');
        });

        Schema::table('stores', function (Blueprint $table) {
            $table->dropColumn(['shopify_shop_domain', 'shopify_access_token']);
        });
    }
};
