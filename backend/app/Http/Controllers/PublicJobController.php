<?php

namespace App\Http\Controllers;

use App\Models\JobOpening;
use Illuminate\Http\Request;

class PublicJobController extends Controller
{
    // Candidate: open jobs, flagged with whether this user already applied.
    public function index(Request $request)
    {
        $appliedJobIds = $request->user()->applications()->pluck('job_opening_id');

        return JobOpening::where('status', 'open')
            ->latest()
            ->get()
            ->map(fn ($job) => [...$job->toArray(), 'has_applied' => $appliedJobIds->contains($job->id)]);
    }

    public function show(JobOpening $job)
    {
        abort_unless($job->status === 'open', 404);

        return $job;
    }
}
