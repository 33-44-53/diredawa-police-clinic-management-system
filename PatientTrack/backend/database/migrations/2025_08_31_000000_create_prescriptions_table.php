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
        Schema::create('prescriptions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('patient_id')->constrained()->onDelete('cascade');
            $table->date('date');
            $table->text('diagnosis');
            $table->json('medications'); // Stores array of medication objects
            $table->string('prescriber_name');
            $table->string('dispenser_name')->nullable();
            $table->string('qualification')->nullable();
            $table->string('registration_number')->nullable();
            $table->string('status')->default('draft'); // draft or final
            $table->string('pharmacy_status')->default('pending');
            $table->timestamps();
            
            // Index for better query performance
            $table->index(['patient_id', 'date']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('prescriptions');
    }
};
