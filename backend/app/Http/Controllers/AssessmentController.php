<?php

namespace App\Http\Controllers;

use App\Models\Application;
use App\Models\Assessment;
use App\Models\JobOpening;
use Illuminate\Http\Request;

class AssessmentController extends Controller
{
    // Recruiter: create/replace the assessment (title + MCQs) for a job opening.
    public function store(Request $request, JobOpening $job)
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'questions' => ['required', 'array', 'min:1'],
            'questions.*.question' => ['required', 'string'],
            'questions.*.option_a' => ['required', 'string'],
            'questions.*.option_b' => ['required', 'string'],
            'questions.*.option_c' => ['required', 'string'],
            'questions.*.option_d' => ['required', 'string'],
            'questions.*.correct_option' => ['required', 'in:a,b,c,d'],
        ]);

        $assessment = Assessment::updateOrCreate(
            ['job_opening_id' => $job->id],
            ['title' => $data['title']],
        );

        $assessment->questions()->delete();
        $assessment->questions()->createMany($data['questions']);

        $assessment->load('questions');
        $assessment->questions->each->makeVisible('correct_option');

        return response()->json($assessment, 201);
    }

    // Candidate: fetch the test for their application (no answer key).
    public function take(Request $request, Application $application)
    {
        abort_unless($application->candidate_id === $request->user()->id, 403);
        abort_if($application->attempt()->exists(), 422, 'You have already taken this test.');

        $assessment = $application->jobOpening->assessment()->with('questions')->first();
        abort_unless($assessment, 404, 'No assessment has been set for this opening yet.');

        return $assessment;
    }

    // Candidate: submit answers; auto-score; update final_score.
    public function submit(Request $request, Application $application)
    {
        abort_unless($application->candidate_id === $request->user()->id, 403);
        abort_if($application->attempt()->exists(), 422, 'You have already taken this test.');

        $assessment = $application->jobOpening->assessment()->with('questions')->first();
        abort_unless($assessment, 404, 'No assessment has been set for this opening yet.');

        $data = $request->validate([
            'answers' => ['required', 'array'], // {question_id: 'a'|'b'|'c'|'d'}
            'answers.*' => ['in:a,b,c,d'],
        ]);

        $questions = $assessment->questions;
        $correct = 0;
        foreach ($questions as $q) {
            if (($data['answers'][$q->id] ?? null) === $q->correct_option) {
                $correct++;
            }
        }
        $score = (int) round($correct / max(1, $questions->count()) * 100);

        $application->attempt()->create([
            'score' => $score,
            'answers' => $data['answers'],
            'completed_at' => now(),
        ]);

        $application->assessment_score = $score;
        $application->status = 'tested';
        $application->recomputeFinalScore();
        $application->save();

        // Results stay internal: recruiters see scores, candidates only get confirmation.
        return response()->json([
            'message' => 'Assessment submitted.',
            'answered' => count($data['answers']),
            'total' => $questions->count(),
        ]);
    }
}
