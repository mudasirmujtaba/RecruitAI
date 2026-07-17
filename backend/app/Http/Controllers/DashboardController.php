<?php

namespace App\Http\Controllers;

use App\Models\Application;
use App\Models\JobOpening;
use App\Models\Task;

class DashboardController extends Controller
{
    public function index()
    {
        return response()->json([
            'openings' => JobOpening::where('status', 'open')->count(),
            'applicants' => Application::count(),
            'evaluated' => Application::whereNotNull('ai_fit_score')->orWhereNotNull('keyword_score')->count(),
            'tested' => Application::whereNotNull('assessment_score')->count(),
            'shortlisted' => Application::where('status', 'shortlisted')->count(),
            'interview' => Application::where('status', 'interview')->count(),
            'hired' => Application::where('status', 'hired')->count(),
            'tasks_open' => Task::where('status', '!=', 'done')->count(),
            'status_breakdown' => Application::selectRaw('status, count(*) as count')
                ->groupBy('status')->pluck('count', 'status'),
            'recent_applications' => Application::with('candidate:id,name', 'jobOpening:id,title')
                ->latest()->limit(5)->get()
                ->makeHidden(['resume_text']),
        ]);
    }
}
