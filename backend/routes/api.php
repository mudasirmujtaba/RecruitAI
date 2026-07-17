<?php

use App\Http\Controllers\ApplicationController;
use App\Http\Controllers\AssessmentController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\JobController;
use App\Http\Controllers\PublicJobController;
use App\Http\Controllers\TaskController;
use Illuminate\Support\Facades\Route;

// Auth
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    // Recruiter / Admin
    Route::middleware('role:recruiter')->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'index']);

        Route::get('/jobs', [JobController::class, 'index']);
        Route::post('/jobs', [JobController::class, 'store']);
        Route::get('/jobs/{job}', [JobController::class, 'show']);
        Route::patch('/jobs/{job}', [JobController::class, 'update']);
        Route::get('/jobs/{job}/ranking', [JobController::class, 'ranking']);
        Route::post('/jobs/{job}/assessment', [AssessmentController::class, 'store']);

        Route::post('/applications/{application}/shortlist', [ApplicationController::class, 'shortlist']);
        Route::post('/applications/{application}/move-interview', [ApplicationController::class, 'moveToInterview']);
        Route::post('/applications/{application}/reject', [ApplicationController::class, 'reject']);
        Route::post('/applications/{application}/hire', [ApplicationController::class, 'hire']);
        Route::get('/applications/{application}/resume', [ApplicationController::class, 'resume']);

        Route::get('/tasks', [TaskController::class, 'index']);
        Route::post('/tasks', [TaskController::class, 'store']);
        Route::patch('/tasks/{task}/status', [TaskController::class, 'updateStatus']);
        Route::delete('/tasks/{task}', [TaskController::class, 'destroy']);
    });

    // Candidate
    Route::middleware('role:candidate')->group(function () {
        Route::get('/openings', [PublicJobController::class, 'index']);
        Route::get('/openings/{job}', [PublicJobController::class, 'show']);
        Route::post('/openings/{job}/apply', [ApplicationController::class, 'store']);
        Route::get('/my/applications', [ApplicationController::class, 'myApplications']);
        Route::get('/assessment/{application}', [AssessmentController::class, 'take']);
        Route::post('/assessment/{application}', [AssessmentController::class, 'submit']);
    });
});
