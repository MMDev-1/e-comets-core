<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('subscription_settings', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->string('setting_key')->unique();
            $table->text('setting_value');
            $table->text('description')->nullable();
            $table->timestamps();
        });

        // Insert default settings
        DB::table('subscription_settings')->insert([
            ['setting_key' => 'monthly_price',        'setting_value' => '29.99',   'description' => 'Monthly subscription price in USD', 'created_at' => now(), 'updated_at' => now()],
            ['setting_key' => 'currency',              'setting_value' => 'USD',     'description' => 'Currency for subscription payments', 'created_at' => now(), 'updated_at' => now()],
            ['setting_key' => 'whish_phone',           'setting_value' => '',        'description' => 'Whish Transfer phone number', 'created_at' => now(), 'updated_at' => now()],
            ['setting_key' => 'omt_account',           'setting_value' => '',        'description' => 'OMT account number/name', 'created_at' => now(), 'updated_at' => now()],
            ['setting_key' => 'bank_name',             'setting_value' => '',        'description' => 'Bank name for transfers', 'created_at' => now(), 'updated_at' => now()],
            ['setting_key' => 'bank_account',          'setting_value' => '',        'description' => 'Bank account number', 'created_at' => now(), 'updated_at' => now()],
            ['setting_key' => 'bank_iban',             'setting_value' => '',        'description' => 'Bank IBAN', 'created_at' => now(), 'updated_at' => now()],
            ['setting_key' => 'payment_instructions',  'setting_value' => 'Please transfer the subscription amount using one of the methods below.', 'description' => 'Payment instructions text', 'created_at' => now(), 'updated_at' => now()],
            ['setting_key' => 'trial_days',            'setting_value' => '7',       'description' => 'Number of trial days for new stores', 'created_at' => now(), 'updated_at' => now()],
        ]);

        Schema::create('subscription_invoices', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->uuid('store_id');
            $table->foreign('store_id')->references('id')->on('stores')->onDelete('cascade');
            $table->string('invoice_number');
            $table->decimal('amount', 10, 2)->default(0);
            $table->string('currency')->default('USD');
            // status: pending, paid, overdue, canceled
            $table->string('status')->default('pending');
            // payment_method: whish_transfer, omt_transfer, bank_transfer, cash
            $table->string('payment_method')->nullable();
            $table->string('payment_reference')->nullable();
            $table->timestamp('period_start');
            $table->timestamp('period_end');
            $table->timestamp('due_date');
            $table->timestamp('paid_at')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('subscription_invoices');
        Schema::dropIfExists('subscription_settings');
    }
};
