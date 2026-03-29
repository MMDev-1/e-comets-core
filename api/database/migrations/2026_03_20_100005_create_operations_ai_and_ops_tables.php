<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('abandoned_carts', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('store_id')->constrained('stores')->cascadeOnDelete();
            $table->string('customer_email');
            $table->string('customer_name')->nullable();
            $table->json('cart_items')->nullable();
            $table->decimal('cart_total', 10, 2)->default(0);
            $table->string('currency', 8)->default('USD');
            $table->timestampTz('reminder_sent_at')->nullable();
            $table->unsignedInteger('reminder_count')->default(0);
            $table->timestampTz('recovered_at')->nullable();
            $table->foreignUuid('order_id')->nullable()->constrained('orders')->nullOnDelete();
            $table->string('session_id')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestampsTz();
        });

        Schema::create('checkout_sessions', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('store_id')->constrained('stores')->cascadeOnDelete();
            $table->string('session_key');
            $table->foreignUuid('order_id')->nullable()->constrained('orders')->nullOnDelete();
            $table->string('status')->default('pending');
            $table->string('cart_hash')->nullable();
            $table->timestampTz('created_at')->useCurrent();
            $table->timestampTz('expires_at')->nullable();
            $table->unique(['store_id', 'session_key']);
        });

        Schema::create('customer_addresses', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('customer_id')->constrained('customers')->cascadeOnDelete();
            $table->string('label')->nullable();
            $table->string('first_name');
            $table->string('last_name');
            $table->string('phone')->nullable();
            $table->string('address_line1');
            $table->string('address_line2')->nullable();
            $table->string('city');
            $table->string('state')->nullable();
            $table->string('postal_code');
            $table->string('country')->nullable();
            $table->boolean('is_default')->nullable();
            $table->timestampsTz();
        });

        Schema::create('customer_segments', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('store_id')->constrained('stores')->cascadeOnDelete();
            $table->string('name');
            $table->text('description')->nullable();
            $table->string('color')->nullable();
            $table->json('conditions')->nullable();
            $table->boolean('is_auto')->nullable();
            $table->unsignedInteger('customer_count')->nullable();
            $table->timestampsTz();
        });

        Schema::create('customer_segment_assignments', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('segment_id')->constrained('customer_segments')->cascadeOnDelete();
            $table->foreignUuid('customer_id')->constrained('customers')->cascadeOnDelete();
            $table->timestampTz('assigned_at')->useCurrent();
            $table->unique(['segment_id', 'customer_id']);
        });

        Schema::create('customer_activities', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('store_id')->constrained('stores')->cascadeOnDelete();
            $table->foreignUuid('customer_id')->constrained('customers')->cascadeOnDelete();
            $table->string('activity_type');
            $table->string('title');
            $table->text('description')->nullable();
            $table->json('metadata')->nullable();
            $table->foreignUuid('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestampTz('created_at')->useCurrent();
        });

        Schema::create('admin_notifications', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('store_id')->nullable()->constrained('stores')->cascadeOnDelete();
            $table->string('type');
            $table->string('title');
            $table->text('message');
            $table->json('metadata')->nullable();
            $table->boolean('is_read')->default(false);
            $table->timestampTz('created_at')->useCurrent();
        });

        Schema::create('import_history', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('store_id')->constrained('stores')->cascadeOnDelete();
            $table->string('file_name')->nullable();
            $table->string('status')->nullable();
            $table->unsignedInteger('total_products')->nullable();
            $table->unsignedInteger('imported')->nullable();
            $table->unsignedInteger('updated')->nullable();
            $table->unsignedInteger('skipped')->nullable();
            $table->unsignedInteger('failed')->nullable();
            $table->unsignedInteger('invalid_rows')->nullable();
            $table->json('product_ids')->nullable();
            $table->json('options')->nullable();
            $table->timestampTz('started_at')->nullable();
            $table->timestampTz('completed_at')->nullable();
            $table->timestampsTz();
        });

        Schema::create('inventory_movements', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('store_id')->constrained('stores')->cascadeOnDelete();
            $table->foreignUuid('product_id')->nullable()->constrained('products')->nullOnDelete();
            $table->foreignUuid('variant_id')->nullable()->constrained('product_variants')->nullOnDelete();
            $table->string('item_name');
            $table->string('item_sku')->nullable();
            $table->string('movement_type');
            $table->integer('quantity_before');
            $table->integer('quantity_change');
            $table->integer('quantity_after');
            $table->string('reason')->nullable();
            $table->string('reference')->nullable();
            $table->text('notes')->nullable();
            $table->foreignUuid('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestampTz('created_at')->useCurrent();
        });

        Schema::create('support_messages', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('store_id')->nullable()->constrained('stores')->cascadeOnDelete();
            $table->string('sender_type');
            $table->uuid('sender_id');
            $table->text('message');
            $table->boolean('is_read')->nullable();
            $table->timestampTz('created_at')->useCurrent();
        });

        Schema::create('support_faq', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('category')->default('general');
            $table->string('question');
            $table->text('answer');
            $table->integer('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestampsTz();
        });

        Schema::create('theme_marketplace', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('name');
            $table->text('description')->nullable();
            $table->string('industry');
            $table->json('config');
            $table->string('preview_image_url')->nullable();
            $table->string('author_name')->nullable();
            $table->foreignUuid('author_store_id')->nullable()->constrained('stores')->nullOnDelete();
            $table->json('tags')->nullable();
            $table->boolean('is_approved')->default(false);
            $table->boolean('is_featured')->default(false);
            $table->unsignedInteger('downloads_count')->nullable();
            $table->unsignedInteger('reviews_count')->nullable();
            $table->decimal('average_rating', 3, 2)->nullable();
            $table->timestampsTz();
        });

        Schema::create('theme_reviews', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('theme_id')->constrained('theme_marketplace')->cascadeOnDelete();
            $table->foreignUuid('store_id')->constrained('stores')->cascadeOnDelete();
            $table->unsignedTinyInteger('rating');
            $table->text('review')->nullable();
            $table->timestampsTz();
        });

        Schema::create('theme_versions', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('store_id')->constrained('stores')->cascadeOnDelete();
            $table->unsignedInteger('version_number');
            $table->string('name')->nullable();
            $table->text('notes')->nullable();
            $table->json('config');
            $table->timestampTz('published_at')->nullable();
            $table->foreignUuid('published_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestampTz('created_at')->useCurrent();
        });

        Schema::create('ai_usage', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('store_id')->constrained('stores')->cascadeOnDelete();
            $table->string('month_year', 7);
            $table->unsignedInteger('requests_used')->default(0);
            $table->unsignedInteger('requests_limit')->nullable();
            $table->timestampsTz();
            $table->unique(['store_id', 'month_year']);
        });

        Schema::create('ai_contexts', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('store_id')->unique()->constrained('stores')->cascadeOnDelete();
            $table->string('brand_name')->nullable();
            $table->string('brand_tone')->default('professional');
            $table->string('industry')->nullable();
            $table->text('target_audience')->nullable();
            $table->json('keywords')->nullable();
            $table->json('forbidden_words')->nullable();
            $table->string('language', 8)->default('en');
            $table->text('seo_guidelines')->nullable();
            $table->json('color_palette')->nullable();
            $table->text('custom_instructions')->nullable();
            $table->timestampsTz();
        });

        Schema::create('ai_prompt_templates', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('name');
            $table->string('slug')->unique();
            $table->text('description')->nullable();
            $table->unsignedInteger('version')->default(1);
            $table->text('prompt_template');
            $table->json('variables')->nullable();
            $table->string('model')->default('google/gemini-2.5-flash');
            $table->unsignedInteger('max_tokens')->default(500);
            $table->decimal('temperature', 3, 2)->default(0.7);
            $table->boolean('is_active')->default(true);
            $table->foreignUuid('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestampsTz();
        });

        Schema::create('ai_execution_log', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('store_id')->nullable()->constrained('stores')->cascadeOnDelete();
            $table->foreignUuid('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignUuid('prompt_template_id')->nullable()->constrained('ai_prompt_templates')->nullOnDelete();
            $table->string('function_name');
            $table->unsignedInteger('input_tokens')->nullable();
            $table->unsignedInteger('output_tokens')->nullable();
            $table->unsignedInteger('total_tokens')->nullable();
            $table->string('model');
            $table->json('request_payload')->nullable();
            $table->longText('response_content')->nullable();
            $table->boolean('response_valid')->default(true);
            $table->json('validation_errors')->nullable();
            $table->unsignedInteger('execution_time_ms')->nullable();
            $table->decimal('cost_estimate', 12, 6)->nullable();
            $table->timestampTz('created_at')->useCurrent();
        });

        Schema::create('ai_output_validators', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('prompt_template_id')->nullable()->constrained('ai_prompt_templates')->cascadeOnDelete();
            $table->string('validator_type');
            $table->json('config');
            $table->text('error_message')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestampTz('created_at')->useCurrent();
        });

        Schema::create('feature_flags', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('name')->unique();
            $table->text('description')->nullable();
            $table->boolean('is_enabled')->default(false);
            $table->string('min_plan', 32)->nullable();
            $table->json('config')->nullable();
            $table->timestampsTz();
        });

        Schema::create('activity_log', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('store_id')->nullable()->constrained('stores')->cascadeOnDelete();
            $table->uuid('actor_id')->nullable();
            $table->string('actor_role')->nullable();
            $table->string('entity_type');
            $table->uuid('entity_id')->nullable();
            $table->string('action');
            $table->json('metadata')->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->timestampTz('created_at')->useCurrent();
        });

        Schema::create('webhook_idempotency', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('idempotency_key')->unique();
            $table->string('webhook_type');
            $table->foreignUuid('store_id')->nullable()->constrained('stores')->cascadeOnDelete();
            $table->string('payload_hash')->nullable();
            $table->json('result')->nullable();
            $table->timestampTz('processed_at')->nullable();
            $table->timestampTz('created_at')->useCurrent();
        });

        if (Schema::getConnection()->getDriverName() === 'pgsql') {
            DB::statement('
                CREATE OR REPLACE VIEW stores_public AS
                SELECT id, name, slug, description, theme, logo_url, banner_url, primary_color, is_active
                FROM stores
                WHERE is_active = true
            ');
        }
    }

    public function down(): void
    {
        if (Schema::getConnection()->getDriverName() === 'pgsql') {
            DB::statement('DROP VIEW IF EXISTS stores_public');
        }

        Schema::dropIfExists('webhook_idempotency');
        Schema::dropIfExists('activity_log');
        Schema::dropIfExists('feature_flags');
        Schema::dropIfExists('ai_output_validators');
        Schema::dropIfExists('ai_execution_log');
        Schema::dropIfExists('ai_prompt_templates');
        Schema::dropIfExists('ai_contexts');
        Schema::dropIfExists('ai_usage');
        Schema::dropIfExists('theme_versions');
        Schema::dropIfExists('theme_reviews');
        Schema::dropIfExists('theme_marketplace');
        Schema::dropIfExists('support_faq');
        Schema::dropIfExists('support_messages');
        Schema::dropIfExists('inventory_movements');
        Schema::dropIfExists('import_history');
        Schema::dropIfExists('admin_notifications');
        Schema::dropIfExists('customer_activities');
        Schema::dropIfExists('customer_segment_assignments');
        Schema::dropIfExists('customer_segments');
        Schema::dropIfExists('customer_addresses');
        Schema::dropIfExists('checkout_sessions');
        Schema::dropIfExists('abandoned_carts');
    }
};
