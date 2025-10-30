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
        Schema::create('lab_results', function (Blueprint $table) {
            $table->id();
            $table->foreignId('patient_id')->constrained()->onDelete('cascade');
            $table->string('lab_id');
            $table->string('specimen_type')->nullable();
            $table->string('collection_date_time')->nullable();
            $table->string('requested_by')->nullable();
            $table->string('department')->nullable();
            $table->string('received_in_lab')->nullable();
            $table->text('clinical_history')->nullable();
            $table->json('tests')->nullable();
            $table->text('general_comments')->nullable();
            $table->string('test_done_by')->nullable();
            $table->string('result_reviewed_by')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('lab_results');
    }
};
