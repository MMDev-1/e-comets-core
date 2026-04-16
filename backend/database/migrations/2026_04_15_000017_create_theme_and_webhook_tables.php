<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('theme_marketplace', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->string('name');
            $table->text('description')->nullable();
            $table->string('preview_image_url')->nullable();
            $table->jsonb('config');
            $table->string('industry');
            $table->uuid('author_store_id')->nullable();
            $table->foreign('author_store_id')->references('id')->on('stores')->onDelete('set null');
            $table->string('author_name')->nullable();
            $table->integer('downloads_count')->default(0);
            $table->boolean('is_featured')->default(false);
            $table->boolean('is_approved')->default(true);
            $table->json('tags')->nullable();
            $table->timestamps();
        });

        Schema::create('theme_versions', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->uuid('store_id');
            $table->foreign('store_id')->references('id')->on('stores')->onDelete('cascade');
            $table->integer('version_number');
            $table->string('name')->nullable();
            $table->jsonb('config');
            $table->timestamp('published_at')->default(DB::raw('now()'));
            $table->foreignId('published_by')->nullable()->constrained('users')->onDelete('set null');
            $table->text('notes')->nullable();
            $table->timestamp('created_at')->default(DB::raw('now()'));

            $table->index('store_id');
        });

        Schema::create('theme_reviews', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->uuid('theme_id');
            $table->foreign('theme_id')->references('id')->on('theme_marketplace')->onDelete('cascade');
            $table->uuid('store_id');
            $table->foreign('store_id')->references('id')->on('stores')->onDelete('cascade');
            $table->integer('rating');
            $table->text('review')->nullable();
            $table->timestamp('created_at')->default(DB::raw('now()'));

            $table->unique(['theme_id', 'store_id']);
        });

        // Webhook idempotency table
        Schema::create('webhook_idempotency', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->string('idempotency_key')->unique();
            $table->string('webhook_type');
            $table->uuid('store_id')->nullable();
            $table->foreign('store_id')->references('id')->on('stores')->onDelete('cascade');
            $table->string('payload_hash')->nullable();
            $table->timestamp('processed_at')->default(DB::raw('now()'));
            $table->jsonb('result')->nullable();
            $table->timestamp('created_at')->default(DB::raw('now()'));

            $table->index('idempotency_key');
            $table->index('store_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('webhook_idempotency');
        Schema::dropIfExists('theme_reviews');
        Schema::dropIfExists('theme_versions');
        Schema::dropIfExists('theme_marketplace');
    }
};
