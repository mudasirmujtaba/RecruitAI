<?php

namespace App\Http\Controllers;

use App\Models\JobOpening;
use Illuminate\Http\Request;

class JobController extends Controller
{
    // Recruiter: all openings with applicant counts.
    public function index()
    {
        return JobOpening::withCount('applications')
            ->with('assessment:id,job_opening_id,title')
            ->latest()
            ->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'department' => ['nullable', 'string', 'max:255'],
            'description' => ['required', 'string'],
            'requirements' => ['required', 'string'],
            'required_skills' => ['required', 'string'],
            'status' => ['sometimes', 'in:open,closed'],
        ]);

        $job = JobOpening::create([...$data, 'created_by' => $request->user()->id]);

        return response()->json($job, 201);
    }

    // Recruiter: opening + applicants with AI scores.
    public function show(JobOpening $job)
    {
        $job->load([
            'applications' => fn ($q) => $q->with('candidate:id,name,email', 'attempt')->latest(),
            'assessment.questions',
        ]);

        // Recruiters may see the answer key.
        $job->assessment?->questions?->each->makeVisible('correct_option');

        return $job;
    }

    public function update(Request $request, JobOpening $job)
    {
        $data = $request->validate([
            'title' => ['sometimes', 'string', 'max:255'],
            'department' => ['nullable', 'string', 'max:255'],
            'description' => ['sometimes', 'string'],
            'requirements' => ['sometimes', 'string'],
            'required_skills' => ['sometimes', 'string'],
            'status' => ['sometimes', 'in:open,closed'],
        ]);

        $job->update($data);

        return $job;
    }

    // Recruiter: applicants sorted by final_score.
    public function ranking(JobOpening $job)
    {
        $applications = $job->applications()
            ->with('candidate:id,name,email')
            ->orderByRaw('final_score DESC NULLS LAST')
            ->get();

        return response()->json([
            'job' => $job->only(['id', 'title', 'department', 'status']),
            'applications' => $applications,
        ]);
    }
}
