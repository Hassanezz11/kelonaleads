<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('prospects', function (Blueprint $table) {
            $table->id();
            $table->uuid()->unique();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();

            $table->string('first_name');
            $table->string('last_name');
            $table->string('email')->nullable();
            $table->string('phone')->nullable();
            $table->string('job_title')->nullable();
            $table->string('company_name')->nullable();
            $table->string('company_website')->nullable();

            $table->enum('source', ['linkedin', 'manual', 'web', 'import', 'referral', 'other'])
                ->default('manual');
            $table->unsignedTinyInteger('score')->default(0);
            $table->enum('stage', ['new', 'contacted', 'qualified', 'unqualified', 'converted', 'lost'])
                ->default('new');
            $table->boolean('gdpr_consent')->default(false);
            $table->json('custom_attributes')->nullable();

            $table->timestamps();
            $table->softDeletes();

            $table->index(['user_id', 'stage']);
            $table->index(['user_id', 'source']);
            $table->index(['user_id', 'score']);
            $table->index(['user_id', 'created_at']);
            $table->index('email');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('prospects');
    }
};
