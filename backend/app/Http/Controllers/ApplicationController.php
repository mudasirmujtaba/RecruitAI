<?php

namespace App\Http\Controllers;

use App\Models\Application;
use App\Models\JobOpening;
use App\Services\ResumeEvaluator;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Smalot\PdfParser\Parser as PdfParser;

class ApplicationController extends Controller
{
    // Candidate applies: upload resume PDF + cover letter, extract text, run AI evaluation.
    public function store(Request $request, JobOpening $job, ResumeEvaluator $evaluator)
    {
        abort_unless($job->status === 'open', 422, 'This opening is closed.');

        $request->validate([
            'resume' => ['required', 'file', 'mimes:pdf', 'max:5120'],
            'cover_letter_text' => ['required', 'string', 'max:10000'],
        ]);

        $alreadyApplied = Application::where('job_opening_id', $job->id)
            ->where('candidate_id', $request->user()->id)
            ->exists();
        abort_if($alreadyApplied, 422, 'You have already applied to this opening.');

        $path = $request->file('resume')->store('resumes');

        $resumeText = '';
        try {
            $parser = new PdfParser();
            $resumeText = $parser->parseFile(Storage::path($path))->getText();
        } catch (\Throwable $e) {
            Log::warning('Resume PDF text extraction failed', ['error' => $e->getMessage()]);
        }

        $application = Application::create([
            'job_opening_id' => $job->id,
            'candidate_id' => $request->user()->id,
            'resume_path' => $path,
            'cover_letter_text' => $request->input('cover_letter_text'),
            'resume_text' => $resumeText,
            'status' => 'applied',
        ]);

        // Synchronous for the MVP (per plan); would be a queued job at scale.
        $evaluator->evaluate($application);

        return response()->json($application->fresh(), 201);
    }

    public function myApplications(Request $request)
    {
        return $request->user()->applications()
            ->with(['jobOpening:id,title,department,status', 'jobOpening.assessment:id,job_opening_id,title', 'attempt:id,application_id,completed_at', 'tasks'])
            ->latest()
            ->get()
            // Candidates see their pipeline status only — all evaluation results stay internal.
            ->makeHidden([
                'resume_text',
                'ai_summary', 'ai_matched_skills', 'ai_missing_skills', 'ai_recommendation',
                'ai_fit_score', 'keyword_score', 'assessment_score', 'final_score',
            ]);
    }

    public function shortlist(Application $application)
    {
        $application->update(['status' => 'shortlisted']);

        return $application;
    }

    public function moveToInterview(Application $application)
    {
        $application->update(['status' => 'interview']);

        return $application;
    }

    public function reject(Application $application)
    {
        $application->update(['status' => 'rejected']);

        return $application;
    }

    public function hire(Application $application)
    {
        $application->update(['status' => 'hired']);

        return $application;
    }

    // Recruiter downloads the original resume file.
    public function resume(Application $application)
    {
        abort_unless(Storage::exists($application->resume_path), 404);

        return Storage::download($application->resume_path, 'resume-'.$application->id.'.pdf');
    }
}
