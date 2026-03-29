<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('profiles', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('user_id')->unique()->constrained('users')->cascadeOnDelete();
            $table->string('email');
            $table->string('full_name')->nullable();
            $table->string('avatar_url')->nullable();
            $table->string('phone')->nullable();
            $table->timestampsTz();
        });

        Schema::create('user_roles', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('role', 32);
            $table->timestampsTz();
            $table->unique(['user_id', 'role']);
        });

        Schema::create('stores', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('owner_id')->constrained('users')->cascadeOnDelete();
            $table->string('name');
            $table->string('slug')->unique();
            $table->text('description')->nullable();
            $table->string('theme', 32)->default('fashion');
            $table->string('logo_url')->nullable();
            $table->string('banner_url')->nullable();
            $table->string('primary_color')->default('#00b4ff');
            $table->boolean('is_active')->default(true);
            $table->string('subscription_status', 32)->default('trial');
            $table->string('subscription_plan', 32)->default('starter');
            $table->timestampTz('trial_ends_at')->nullable();
            $table->string('stripe_account_id')->nullable();
            $table->string('stripe_subscription_id')->nullable();
            $table->json('settings')->nullable();
            $table->string('subdomain')->nullable();
            $table->string('custom_domain')->nullable();
            $table->boolean('domain_verified')->nullable();
            $table->boolean('redirect_to_custom_domain')->nullable();
            $table->boolean('abandoned_cart_enabled')->default(false);
            $table->unsignedInteger('abandoned_cart_delay_hours')->default(1);
            $table->unsignedInteger('abandoned_cart_max_reminders')->default(3);
            $table->text('abandoned_cart_email_subject')->nullable();
            $table->text('abandoned_cart_email_content')->nullable();
            $table->timestampsTz();
        });

        Schema::create('user_store_access', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignUuid('store_id')->constrained('stores')->cascadeOnDelete();
            $table->string('access_level', 16)->default('view');
            $table->foreignUuid('granted_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestampsTz();
            $table->unique(['user_id', 'store_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('user_store_access');
        Schema::dropIfExists('stores');
        Schema::dropIfExists('user_roles');
        Schema::dropIfExists('profiles');
    }
};
