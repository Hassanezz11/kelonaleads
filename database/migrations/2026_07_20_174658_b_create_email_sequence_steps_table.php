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
        Schema::create('email_sequence_steps', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sequence_id')->constrained('email_sequences')->cascadeOnDelete();
            $table->unsignedSmallInteger('step_order')->default(0);
            $table->unsignedSmallInteger('delay_days')->default(0);
            $table->foreignId('template_id')->nullable()->constrained('email_templates')->nullOnDelete();
            $table->boolean('use_ai_generation')->default(false);
            $table->enum('tone', ['professional', 'casual', 'formal', 'persuasive'])->nullable();
            $table->timestamps();

            $table->index(['sequence_id', 'step_order']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('email_sequence_steps');
    }
};
