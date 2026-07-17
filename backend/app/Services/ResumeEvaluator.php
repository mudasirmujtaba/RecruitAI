<?php

namespace App\Services;

use App\Models\Application;
use App\Models\JobOpening;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class ResumeEvaluator
{
    /**
     * Evaluate an application's resume against the job opening.
     * Always computes the deterministic keyword score; layers the Groq
     * LLM evaluation on top when an API key is configured and the call succeeds.
     */
    public function evaluate(Application $application): void
    {
        $job = $application->jobOpening;

        $application->keyword_score = $this->keywordScore($job, $application);

        $ai = $this->groqEvaluate($job, $application);
        if ($ai !== null) {
            $application->ai_fit_score = max(0, min(100, (int) ($ai['fit_score'] ?? 0)));
            $application->ai_matched_skills = $ai['matched_skills'] ?? [];
            $application->ai_missing_skills = $ai['missing_skills'] ?? [];
            $application->ai_summary = $ai['summary'] ?? null;
            $application->ai_recommendation = $ai['recommendation'] ?? null;
        }

        // Only advance from 'applied' — re-evaluation must not downgrade a later stage.
        if ($application->status === 'applied') {
            $application->status = 'evaluated';
        }
        $application->recomputeFinalScore();
        $application->save();
    }

    /**
     * Deterministic fallback: percentage of required skills found in the
     * resume text + cover letter.
     */
    public function keywordScore(JobOpening $job, Application $application): int
    {
        $skills = $job->requiredSkillsList();
        if (empty($skills)) {
            return 0;
        }

        $haystack = mb_strtolower(($application->resume_text ?? '').' '.($application->cover_letter_text ?? ''));
        $hits = 0;
        foreach ($skills as $skill) {
            if ($skill !== '' && str_contains($haystack, mb_strtolower($skill))) {
                $hits++;
            }
        }

        return (int) round($hits / count($skills) * 100);
    }

    /**
     * Call Groq (OpenAI-compatible chat completions) asking for strict JSON.
     * Returns null on any failure so the caller falls back to keyword_score.
     */
    private function groqEvaluate(JobOpening $job, Application $application): ?array
    {
        $apiKey = config('services.groq.key');
        if (! $apiKey) {
            return null;
        }

        $resumeText = mb_substr($application->resume_text ?? '', 0, 12000);
        $coverLetter = mb_substr($application->cover_letter_text ?? '', 0, 4000);

        $prompt = <<<PROMPT
You are a strict technical recruiter. Evaluate the candidate below against the job.

JOB TITLE: {$job->title}
JOB REQUIREMENTS:
{$job->requirements}
REQUIRED SKILLS: {$job->required_skills}

CANDIDATE RESUME TEXT:
{$resumeText}

CANDIDATE COVER LETTER:
{$coverLetter}

Respond with ONLY a JSON object, no markdown fences, exactly this shape:
{"fit_score": <integer 0-100>, "matched_skills": [<strings>], "missing_skills": [<strings>], "summary": "<2-3 sentence assessment>", "recommendation": "<shortlist|maybe|reject>"}
PROMPT;

        try {
            $response = Http::withToken($apiKey)
                ->timeout(45)
                ->post('https://api.groq.com/openai/v1/chat/completions', [
                    'model' => config('services.groq.model', 'llama-3.3-70b-versatile'),
                    'temperature' => 0.2,
                    'response_format' => ['type' => 'json_object'],
                    'messages' => [
                        ['role' => 'system', 'content' => 'You output only valid JSON. No prose, no code fences.'],
                        ['role' => 'user', 'content' => $prompt],
                    ],
                ]);

            if (! $response->successful()) {
                Log::warning('Groq evaluation failed', ['status' => $response->status(), 'body' => $response->body()]);

                return null;
            }

            $content = $response->json('choices.0.message.content', '');
            // Strip code fences defensively even though we asked for raw JSON.
            $content = trim(preg_replace('/^```(?:json)?|```$/m', '', $content));

            $decoded = json_decode($content, true);
            if (! is_array($decoded) || ! isset($decoded['fit_score'])) {
                Log::warning('Groq returned unparseable JSON', ['content' => $content]);

                return null;
            }

            return $decoded;
        } catch (\Throwable $e) {
            Log::warning('Groq evaluation exception', ['error' => $e->getMessage()]);

            return null;
        }
    }
}
