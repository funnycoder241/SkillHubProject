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
        Schema::create('lessons', function (Blueprint $table) {
            $table->id();
            $table->foreignId('course_id')->constrained('courses')->cascadeOnDelete();
            $table->string('module_title'); // Groups lessons (e.g. "Chapter 1: Basics")
            $table->string('title');
            $table->text('description')->nullable();
            $table->longText('content')->nullable(); // Markdown or HTML text content
            $table->string('video_url')->nullable();
            $table->integer('duration')->default(0); // in minutes
            $table->integer('sort_order')->default(0);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('lessons');
    }
};
