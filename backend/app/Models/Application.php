<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Application extends Model
{
    protected $fillable = [
        'job_opening_id',
        'candidate_id',
        'resume_path',
        'cover_letter_text',
        'resume_text',
        'ai_fit_score',
        'ai_matched_skills',
        'ai_missing_skills',
        'ai_summary',
        'ai_recommendation',
        'keyword_score',
        'assessment_score',
        'final_score',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'ai_matched_skills' => 'array',
            'ai_missing_skills' => 'array',
            'final_score' => 'float',
        ];
    }

    public function jobOpening(): BelongsTo
    {
        return $this->belongsTo(JobOpening::class);
    }

    public function candidate(): BelongsTo
    {
        return $this->belongsTo(User::class, 'candidate_id');
    }

    public function attempt(): HasOne
    {
        return $this->hasOne(AssessmentAttempt::class);
    }

    public function tasks(): HasMany
    {
        return $this->hasMany(Task::class);
    }

    /**
     * final_score = 0.6 * AI fit (or keyword fallback) + 0.4 * assessment score.
     * Computed with whatever components exist so ranking works at every stage.
     */
    public function recomputeFinalScore(): void
    {
        $ai = $this->ai_fit_score ?? $this->keyword_score;
        $test = $this->assessment_score;

        if ($ai !== null && $test !== null) {
            $this->final_score = round(0.6 * $ai + 0.4 * $test, 2);
        } elseif ($ai !== null) {
            $this->final_score = round(0.6 * $ai, 2);
        } elseif ($test !== null) {
            $this->final_score = round(0.4 * $test, 2);
        }
    }
}
