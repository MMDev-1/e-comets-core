<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ai_usage', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->uuid('store_id');
            $table->foreign('store_id')->references('id')->on('stores')->onDelete('cascade');
            // Format: YYYY-MM
            $table->string('month_year');
            $table->integer('requests_used')->default(0);
            $table->integer('requests_limit')->default(0);
            $table->timestamps();

            $table->unique(['store_id', 'month_year']);
            $table->index('store_id');
        });

        Schema::create('admin_notifications', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            // type: new_store, payment_pending, payment_submitted, trial_ending, subscription_expired
            $table->string('type');
            $table->string('title');
            $table->text('message');
            $table->uuid('store_id')->nullable();
            $table->foreign('store_id')->references('id')->on('stores')->onDelete('cascade');
            $table->boolean('is_read')->default(false);
            $table->jsonb('metadata')->default('{}');
            $table->timestamp('created_at')->default(DB::raw('now()'));
        });

        Schema::create('inventory_movements', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->uuid('store_id');
            $table->foreign('store_id')->references('id')->on('stores')->onDelete('cascade');
            $table->uuid('product_id')->nullable();
            $table->foreign('product_id')->references('id')->on('products')->onDelete('set null');
            $table->uuid('variant_id')->nullable();
            $table->foreign('variant_id')->references('id')->on('product_variants')->onDelete('set null');
            $table->string('item_name');
            $table->string('item_sku')->nullable();
            // movement_type: received, sold, returned, damaged, correction, import, other
            $table->string('movement_type');
            $table->integer('quantity_before');
            $table->integer('quantity_change');
            $table->integer('quantity_after');
            $table->text('reason')->nullable();
            $table->text('notes')->nullable();
            $table->string('reference')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamp('created_at')->default(DB::raw('now()'));

            $table->index('store_id');
        });

        Schema::create('customer_activities', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->uuid('customer_id');
            $table->foreign('customer_id')->references('id')->on('customers')->onDelete('cascade');
            $table->uuid('store_id');
            $table->foreign('store_id')->references('id')->on('stores')->onDelete('cascade');
            $table->string('activity_type');
            $table->string('title');
            $table->text('description')->nullable();
            $table->jsonb('metadata')->default('{}');
            $table->timestamp('created_at')->default(DB::raw('now()'));

            $table->index('customer_id');
        });

        Schema::create('customer_segments', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->uuid('store_id');
            $table->foreign('store_id')->references('id')->on('stores')->onDelete('cascade');
            $table->string('name');
            $table->text('description')->nullable();
            $table->string('color')->default('#3B82F6');
            $table->jsonb('conditions')->default('[]');
            $table->boolean('is_auto')->default(false);
            $table->integer('customer_count')->default(0);
            $table->timestamps();
        });

        Schema::create('customer_segment_assignments', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->uuid('customer_id');
            $table->foreign('customer_id')->references('id')->on('customers')->onDelete('cascade');
            $table->uuid('segment_id');
            $table->foreign('segment_id')->references('id')->on('customer_segments')->onDelete('cascade');
            $table->timestamp('assigned_at')->default(DB::raw('now()'));

            $table->unique(['customer_id', 'segment_id']);
        });

        Schema::create('activity_log', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->foreignId('actor_id')->nullable()->constrained('users')->onDelete('set null');
            $table->string('actor_role')->nullable();
            $table->uuid('store_id')->nullable();
            $table->foreign('store_id')->references('id')->on('stores')->onDelete('cascade');
            $table->string('action');
            $table->string('entity_type');
            $table->uuid('entity_id')->nullable();
            $table->jsonb('metadata')->default('{}');
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->timestamp('created_at')->default(DB::raw('now()'));

            $table->index('store_id');
            $table->index('actor_id');
        });

        Schema::create('import_history', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->uuid('store_id');
            $table->foreign('store_id')->references('id')->on('stores')->onDelete('cascade');
            $table->timestamp('started_at')->default(DB::raw('now()'));
            $table->timestamp('completed_at')->nullable();
            $table->string('status')->default('in_progress');
            $table->integer('total_products')->default(0);
            $table->integer('imported')->default(0);
            $table->integer('updated')->default(0);
            $table->integer('skipped')->default(0);
            $table->integer('failed')->default(0);
            $table->integer('invalid_rows')->default(0);
            $table->json('product_ids')->default('[]');
            $table->string('file_name')->nullable();
            $table->jsonb('options')->default('{}');
            $table->timestamp('created_at')->default(DB::raw('now()'));
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('import_history');
        Schema::dropIfExists('activity_log');
        Schema::dropIfExists('customer_segment_assignments');
        Schema::dropIfExists('customer_segments');
        Schema::dropIfExists('customer_activities');
        Schema::dropIfExists('inventory_movements');
        Schema::dropIfExists('admin_notifications');
        Schema::dropIfExists('ai_usage');
    }
};
