<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('store_domains', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->uuid('store_id');
            $table->foreign('store_id')->references('id')->on('stores')->onDelete('cascade');
            $table->string('domain', 255);
            // status: pending, active, failed
            $table->string('status', 50)->default('pending');
            $table->timestamp('verified_at')->nullable();
            $table->boolean('ssl_provisioned')->default(false);
            $table->boolean('redirect_enabled')->default(true);
            $table->boolean('primary_domain')->default(true);
            $table->string('cloudflare_hostname_id')->nullable();
            $table->string('ssl_status')->nullable();
            $table->string('verification_txt_name')->nullable();
            $table->string('verification_txt_value')->nullable();
            $table->timestamps();

            $table->unique('domain');
            $table->unique('store_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('store_domains');
    }
};
