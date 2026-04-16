<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('stores', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->foreignId('owner_id')->constrained('users')->onDelete('cascade');
            $table->string('name');
            $table->string('slug')->unique();
            $table->text('description')->nullable();
            // theme: cosmetics, electronics, fashion, food, home, health, toys
            $table->string('theme')->default('fashion');
            $table->string('logo_url')->nullable();
            $table->string('banner_url')->nullable();
            $table->string('primary_color')->default('#00b4ff');
            $table->boolean('is_active')->default(true);
            // subscription_status: trial, active, past_due, canceled, paused
            $table->string('subscription_status')->default('trial');
            // subscription_plan: starter, grow, business, enterprise
            $table->string('subscription_plan')->default('starter');
            $table->timestamp('trial_ends_at')->nullable()->default(DB::raw("now() + interval '7 days'"));
            $table->string('stripe_account_id')->nullable();
            $table->string('stripe_subscription_id')->nullable();
            $table->string('subdomain')->nullable()->unique();
            $table->string('custom_domain')->nullable()->unique();
            $table->boolean('domain_verified')->default(false);
            $table->boolean('redirect_to_custom_domain')->default(true);
            $table->jsonb('settings')->default('{}');
            $table->timestamps();

            $table->index('owner_id');
            $table->index('slug');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('stores');
    }
};
