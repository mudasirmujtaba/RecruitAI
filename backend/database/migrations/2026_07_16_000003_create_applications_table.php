<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('applications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('job_opening_id')->constrained()->cascadeOnDelete();
            $table->foreignId('candidate_id')->constrained('users')->cascadeOnDelete();
            $table->string('resume_path');
            $table->text('cover_letter_text')->nullable();
            $table->longText('resume_text')->nullable();
            $table->integer('ai_fit_score')->nullable();
            $table->json('ai_matched_skills')->nullable();
            $table->json('ai_missing_skills')->nullable();
            $table->text('ai_summary')->nullable();
            $table->string('ai_recommendation')->nullable(); // shortlist | maybe | reject
            $table->integer('keyword_score')->nullable();    // deterministic fallback
            $table->integer('assessment_score')->nullable();
            $table->decimal('final_score', 5, 2)->nullable();
            $table->string('status')->default('applied'); // applied|evaluated|tested|shortlisted|interview|rejected|hired
            $table->timestamps();
            $table->unique(['job_opening_id', 'candidate_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('applications');
    }
};
