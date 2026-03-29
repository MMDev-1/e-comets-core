<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('platform_support_tickets', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('from_email');
            $table->string('subject');
            $table->text('body');
            $table->string('status')->default('open');
            $table->timestampsTz();
        });

        Schema::create('platform_support_messages', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('ticket_id')->constrained('platform_support_tickets')->cascadeOnDelete();
            $table->foreignUuid('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->boolean('from_admin')->default(false);
            $table->text('body');
            $table->timestampTz('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('platform_support_messages');
        Schema::dropIfExists('platform_support_tickets');
    }
};
