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
        Schema::create('patients', function (Blueprint $table) {
            $table->id();
            $table->string('medical_record_no')->unique();
            $table->string('name');
            $table->enum('sex', ['Male', 'Female']);
            $table->integer('age');
            $table->string('designation')->nullable();
            $table->text('address');
            $table->string('region')->nullable();
            $table->string('subcity')->nullable();
            $table->string('kebele')->nullable();
            $table->string('phone_number')->nullable();
            $table->string('ketena')->nullable();
            $table->string('house_number')->nullable();
            $table->string('faculty')->nullable();
            $table->date('date_of_registration');
            $table->string('email')->nullable()->unique();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('patients');
    }
};
