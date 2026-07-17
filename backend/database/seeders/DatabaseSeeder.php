<?php

namespace Database\Seeders;

use App\Models\Assessment;
use App\Models\JobOpening;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::firstOrCreate(
            ['email' => 'admin@demo.com'],
            ['name' => 'Admin Recruiter', 'password' => Hash::make('password'), 'role' => 'admin'],
        );

        User::firstOrCreate(
            ['email' => 'recruiter@demo.com'],
            ['name' => 'Rania Recruiter', 'password' => Hash::make('password'), 'role' => 'recruiter'],
        );

        User::firstOrCreate(
            ['email' => 'candidate@demo.com'],
            ['name' => 'Carlos Candidate', 'password' => Hash::make('password'), 'role' => 'candidate'],
        );

        $laravelJob = JobOpening::firstOrCreate(
            ['title' => 'Laravel Backend Developer'],
            [
                'department' => 'Engineering',
                'description' => 'We are looking for a backend developer to build and maintain our recruitment platform APIs, integrations, and background jobs.',
                'requirements' => "3+ years PHP experience.\nStrong Laravel knowledge (Eloquent, queues, testing).\nExperience with PostgreSQL or MySQL.\nComfortable integrating third-party REST APIs.\nGit workflow experience.",
                'required_skills' => 'PHP, Laravel, PostgreSQL, REST API, Git',
                'status' => 'open',
                'created_by' => $admin->id,
            ],
        );

        $reactJob = JobOpening::firstOrCreate(
            ['title' => 'React Frontend Developer'],
            [
                'department' => 'Engineering',
                'description' => 'Build modern, responsive interfaces for our hiring products using React and a REST API backend.',
                'requirements' => "2+ years building SPAs with React.\nSolid JavaScript/TypeScript fundamentals.\nExperience consuming REST APIs.\nCSS layout skills (flexbox/grid).\nTesting experience is a plus.",
                'required_skills' => 'React, JavaScript, TypeScript, CSS, REST API',
                'status' => 'open',
                'created_by' => $admin->id,
            ],
        );

        if (! $laravelJob->assessment) {
            $assessment = Assessment::create(['job_opening_id' => $laravelJob->id, 'title' => 'Laravel & PHP Fundamentals']);
            $assessment->questions()->createMany([
                [
                    'question' => 'Which artisan command runs database migrations?',
                    'option_a' => 'php artisan db:run',
                    'option_b' => 'php artisan migrate',
                    'option_c' => 'php artisan schema:build',
                    'option_d' => 'php artisan db:migrate',
                    'correct_option' => 'b',
                ],
                [
                    'question' => 'In Eloquent, which relationship fits "a JobOpening has many Applications"?',
                    'option_a' => 'belongsTo',
                    'option_b' => 'hasOne',
                    'option_c' => 'hasMany',
                    'option_d' => 'morphTo',
                    'correct_option' => 'c',
                ],
                [
                    'question' => 'What does Laravel middleware primarily do?',
                    'option_a' => 'Compiles Blade templates',
                    'option_b' => 'Filters/inspects HTTP requests entering the application',
                    'option_c' => 'Manages database transactions',
                    'option_d' => 'Schedules queued jobs',
                    'correct_option' => 'b',
                ],
                [
                    'question' => 'Which PostgreSQL type is best for storing structured JSON with indexing support?',
                    'option_a' => 'TEXT',
                    'option_b' => 'BYTEA',
                    'option_c' => 'JSONB',
                    'option_d' => 'HSTORE',
                    'correct_option' => 'c',
                ],
                [
                    'question' => 'What HTTP status code should a successful resource creation return?',
                    'option_a' => '200',
                    'option_b' => '201',
                    'option_c' => '204',
                    'option_d' => '302',
                    'correct_option' => 'b',
                ],
            ]);
        }

        if (! $reactJob->assessment) {
            $assessment = Assessment::create(['job_opening_id' => $reactJob->id, 'title' => 'React & JavaScript Fundamentals']);
            $assessment->questions()->createMany([
                [
                    'question' => 'Which hook is used to hold local component state in React?',
                    'option_a' => 'useEffect',
                    'option_b' => 'useMemo',
                    'option_c' => 'useState',
                    'option_d' => 'useRef',
                    'correct_option' => 'c',
                ],
                [
                    'question' => 'What does useEffect with an empty dependency array do?',
                    'option_a' => 'Runs on every render',
                    'option_b' => 'Runs once after the first render',
                    'option_c' => 'Never runs',
                    'option_d' => 'Runs only on unmount',
                    'correct_option' => 'b',
                ],
                [
                    'question' => 'Which is the correct way to render a list in JSX?',
                    'option_a' => 'items.map(i => <li key={i.id}>{i.name}</li>)',
                    'option_b' => 'for (i of items) { <li>{i}</li> }',
                    'option_c' => 'items.forEach(i => <li>{i}</li>)',
                    'option_d' => '<li repeat={items} />',
                    'correct_option' => 'a',
                ],
                [
                    'question' => 'What does JSON.parse do?',
                    'option_a' => 'Converts an object to a JSON string',
                    'option_b' => 'Validates JSON syntax only',
                    'option_c' => 'Converts a JSON string to a JavaScript value',
                    'option_d' => 'Minifies JSON',
                    'correct_option' => 'c',
                ],
                [
                    'question' => 'Which CSS layout is best for a responsive two-dimensional grid of cards?',
                    'option_a' => 'float',
                    'option_b' => 'CSS Grid',
                    'option_c' => 'position: absolute',
                    'option_d' => 'inline-block',
                    'correct_option' => 'b',
                ],
            ]);
        }
    }
}
