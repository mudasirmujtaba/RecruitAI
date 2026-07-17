<div align="center">

<img src="docs/connect-logo.png" alt="Connect — where insights meet ideas!" width="220" />

# Connect HR — AI-Powered Recruitment & Onboarding System

An end-to-end hiring platform: candidates apply with a resume and cover letter, an LLM evaluates
their fit against the job requirements, skill assessments are scored automatically, and recruiters
work from a ranked shortlist through interview and onboarding task management.

![Laravel](https://img.shields.io/badge/Laravel-13-FF2D20?logo=laravel&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-18-4169E1?logo=postgresql&logoColor=white)
![Groq](https://img.shields.io/badge/AI-Groq%20·%20Llama%203.3%2070B-F55036)
![License](https://img.shields.io/badge/status-MVP-success)

</div>

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Screenshots](#screenshots)
- [How the AI Evaluation Works](#how-the-ai-evaluation-works)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Demo Accounts](#demo-accounts)
- [API Reference](#api-reference)
- [Design Decisions](#design-decisions)
- [Roadmap](#roadmap)

---

## Overview

Connect HR implements the complete recruitment pipeline in one system:

```
Job Opening → Application (Resume + Cover Letter) → AI Resume Evaluation (fit score)
→ Assessment Test → Combined Ranking → Shortlist → Interview → Onboarding Tasks
```

Every applicant receives **two independent evaluations** — a semantic review by an LLM
(Groq, Llama 3.3 70B) and a deterministic keyword match — which are blended with their
assessment result into a single ranking score:

> **Final score = 0.6 × AI fit score + 0.4 × assessment score**
> *(falls back to the keyword score when the AI is unavailable — the pipeline never breaks)*

## Key Features

### For HR / Recruiters
- 📊 **HR Dashboard** — live hiring funnel (applied → evaluated → tested → shortlisted → interview → hired), headline stats, and recent applications
- 📋 **Job opening management** — create, edit, close/reopen openings with structured requirements and required skills
- 🤖 **AI applicant evaluation** — fit score (0–100), matched/missing skills, a written assessment summary, and a shortlist/maybe/reject recommendation per applicant
- 📝 **Assessment builder** — attach an MCQ test to any opening; auto-scored on submission
- 🏆 **Ranked shortlist** — applicants sorted by combined final score with one-click Shortlist / Interview / Hire / Reject actions
- ✅ **Onboarding task board** — kanban (to-do / in progress / done) for interview- and hire-stage candidates
- 📄 **Resume access** — download any applicant's original PDF; read cover letters inline

### For Candidates
- 🔍 Browse open positions with skill tags and clean, compact job cards
- 📤 Apply with a PDF resume + cover letter (one application per opening)
- 🧪 Take the role's assessment directly in the browser (single attempt)
- 📈 Track application status in real time (results stay internal to HR — candidates see stage, not scores)
- 📋 See onboarding tasks assigned to them after hiring

### Platform
- 🔐 Token authentication (Laravel Sanctum) with role-based access control (admin / recruiter / candidate)
- 🛡️ Server-side enforcement of every role rule — hidden answer keys, internal-only scores, guarded routes
- 🎨 Connect-branded, fully responsive UI (desktop → mobile)

## Screenshots

### Recruiter / HR side

| HR Dashboard | Job Openings |
| :---: | :---: |
| ![HR Dashboard](docs/screenshots/hr-dashboard.png) | ![Job Openings](docs/screenshots/job-openings.png) |

**AI evaluation of an applicant** — fit score, keyword fallback, assessment and final score, the
LLM's written summary with a recommendation, and matched (✓) vs missing (✗) skills:

![Applicant AI evaluation](docs/screenshots/applicant-ai-evaluation.png)

| Candidate Ranking | Onboarding Task Board |
| :---: | :---: |
| ![Ranking](docs/screenshots/candidate-ranking.png) | ![Task Board](docs/screenshots/task-board.png) |

### Candidate side

| Sign in | Create account |
| :---: | :---: |
| ![Login](docs/screenshots/login.png) | ![Sign up](docs/screenshots/signup.png) |

| Open Positions | My Applications |
| :---: | :---: |
| ![Openings](docs/screenshots/candidate-openings.png) | ![My Applications](docs/screenshots/my-applications.png) |

## How the AI Evaluation Works

Implemented in [`backend/app/Services/ResumeEvaluator.php`](backend/app/Services/ResumeEvaluator.php):

1. **Text extraction** — on submission, the resume PDF is parsed to plain text
   (`smalot/pdfparser`); extraction failures are logged, never fatal.
2. **LLM evaluation** — one prompt containing the job title, requirements, and required skills
   plus the candidate's resume text and cover letter is sent to Groq's OpenAI-compatible API
   (`llama-3.3-70b-versatile`, temperature 0.2, JSON response format). The model acts as a strict
   technical recruiter and returns:
   ```json
   {
     "fit_score": 0-100,
     "matched_skills": [],
     "missing_skills": [],
     "summary": "2-3 sentence assessment",
     "recommendation": "shortlist | maybe | reject"
   }
   ```
   The response is defensively parsed (code fences stripped, scores clamped, try/catch).
3. **Deterministic fallback** — independently, a keyword score is always computed: the percentage
   of required skills found verbatim in the resume + cover letter. If the API key is missing or the
   call fails, ranking proceeds on this score — **the pipeline degrades gracefully instead of breaking**.
4. **Combined ranking** — `final_score = 0.6 × (AI fit ?? keyword) + 0.4 × assessment`, recomputed
   whenever a component changes, and used to sort the recruiter's ranking view.

Because the LLM reads meaning rather than matching strings, a resume saying *"built RAG pipelines
in production"* scores against an *"LLMs"* requirement even though the keyword never appears —
the screenshot above shows a real case where keyword matching gave 32 while the semantic
evaluation gave 85.

## Architecture

```
[React 19 SPA  ·  Vite  ·  :5173]
        │  JSON  (Bearer token via Laravel Sanctum)
        ▼
[Laravel 13 REST API  ·  :8000]
   ├── Auth & roles (admin / recruiter / candidate)
   ├── Job openings CRUD
   ├── Applications (PDF upload → text extraction)
   ├── ResumeEvaluator ──HTTPS──► [Groq API · Llama 3.3 70B]
   ├── Assessments (MCQ, auto-scored, single attempt)
   ├── Ranking & pipeline actions (shortlist / interview / hire / reject)
   └── Onboarding tasks (kanban)
        │  Eloquent ORM
        ▼
[PostgreSQL 18]          [Local storage: resume PDFs]
```

## Tech Stack

| Layer | Choice | Notes |
| ----- | ------ | ----- |
| Backend | Laravel 13 (PHP 8.3) | REST API, validation, Eloquent ORM |
| Auth | Laravel Sanctum | Token auth + custom role middleware |
| Database | PostgreSQL 18 | Relational schema with cascading FKs, JSON columns for AI output |
| Frontend | React 19 + Vite + React Router 7 | SPA, Axios client with auth interceptors |
| Typography/UI | Inter (self-hosted), custom design system | Connect brand palette, responsive |
| Resume parsing | smalot/pdfparser | PDF → text at upload time |
| AI | Groq API — `llama-3.3-70b-versatile` | Free tier, OpenAI-compatible, strict-JSON prompting |

## Project Structure

```
├── backend/                      # Laravel REST API
│   ├── app/
│   │   ├── Http/Controllers/     # Auth, Job, Application, Assessment, Task, Dashboard
│   │   ├── Http/Middleware/      # EnsureRole (role-based access)
│   │   ├── Models/               # User, JobOpening, Application, Assessment,
│   │   │                         # AssessmentQuestion, AssessmentAttempt, Task
│   │   └── Services/
│   │       └── ResumeEvaluator.php   # Groq LLM call + keyword fallback
│   ├── database/migrations/      # Full schema
│   ├── database/seeders/         # Demo users, jobs, assessments
│   └── routes/api.php            # All API routes
├── frontend/                     # React SPA
│   └── src/
│       ├── api.js                # Axios instance (token + 401 handling)
│       ├── AuthContext.jsx       # Session state
│       ├── components/           # Layout, shared UI (badges, score bars, brand)
│       └── pages/
│           ├── recruiter/        # Dashboard, Jobs, JobDetail (+AI view), Ranking, TaskBoard
│           └── candidate/        # Openings, Apply, MyApplications, TakeTest
└── docs/screenshots/             # Images used in this README
```

## Getting Started

### Prerequisites

- PHP 8.3+ with `pdo_pgsql`, `mbstring`, `curl`, `openssl`, `fileinfo` extensions
- Composer
- Node.js 20+
- PostgreSQL 14+

> **Windows note:** if PHP was installed without a CA bundle, HTTPS calls (including Groq) fail
> with `cURL error 60`. Download [cacert.pem](https://curl.se/ca/cacert.pem) and set
> `curl.cainfo` / `openssl.cafile` in `php.ini` to its path.

### 1 — Database

```sql
CREATE DATABASE recruitment;
```

### 2 — Backend

```bash
cd backend
composer install
cp .env.example .env          # fresh clones only — then set the values below
php artisan key:generate
php artisan migrate --seed
php artisan serve --port=8000
```

`.env` essentials:

```env
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=recruitment
DB_USERNAME=postgres
DB_PASSWORD=your_password

GROQ_API_KEY=gsk_...          # free key: https://console.groq.com/keys
GROQ_MODEL=llama-3.3-70b-versatile
```

> Without a Groq key the system still runs end-to-end — applicants are scored by keyword match
> and the AI fit column shows "—".

### 3 — Frontend

```bash
cd frontend
npm install
npm run dev                   # http://localhost:5173
```

## Demo Accounts

Seeded by `php artisan migrate --seed` (password for all: **`password`**):

| Role | Email | Sees |
| ---- | ----- | ---- |
| Admin | `admin@demo.com` | Dashboard, openings, ranking, task board |
| Recruiter | `recruiter@demo.com` | Same as admin |
| Candidate | `candidate@demo.com` | Openings, apply, assessments, own status |

Public sign-up always creates **candidate** accounts; staff roles are seeded or created by an admin.

## API Reference

All endpoints are under `/api`. Authenticated routes require `Authorization: Bearer <token>`.

### Auth

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| POST | `/register` | Create a candidate account → token |
| POST | `/login` | Sign in → token |
| POST | `/logout` | Revoke current token |
| GET | `/me` | Current user |

### Recruiter / Admin

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| GET | `/dashboard` | Funnel counts, breakdown, recent applications |
| GET / POST | `/jobs` | List / create openings |
| GET / PATCH | `/jobs/{id}` | Opening detail with applicants / edit fields & status |
| GET | `/jobs/{id}/ranking` | Applicants sorted by final score |
| POST | `/jobs/{id}/assessment` | Create/replace the opening's MCQ test |
| POST | `/applications/{id}/shortlist` · `/move-interview` · `/hire` · `/reject` | Pipeline actions |
| GET | `/applications/{id}/resume` | Download original resume PDF |
| GET / POST | `/tasks` | Task board / create task |
| PATCH | `/tasks/{id}/status` | Move task (todo / in_progress / done) |
| DELETE | `/tasks/{id}` | Remove task |

### Candidate

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| GET | `/openings` | Open positions (with has-applied flag) |
| GET | `/openings/{id}` | Opening detail |
| POST | `/openings/{id}/apply` | Multipart: `resume` (PDF ≤ 5 MB) + `cover_letter_text` — triggers evaluation |
| GET | `/my/applications` | Own applications (status only — no internal scores) |
| GET / POST | `/assessment/{applicationId}` | Fetch test (no answer key) / submit answers (single attempt) |

## Design Decisions

- **AI with a deterministic fallback** — the LLM call can fail (network, quota, malformed JSON);
  the keyword score guarantees every applicant is always ranked. Both scores are shown side by
  side so recruiters can judge when they disagree.
- **Results are internal** — candidates see their pipeline stage, never raw scores. Enforced in
  the API (fields stripped server-side), not just hidden in the UI.
- **Answer keys never leave the server** — the questions endpoint hides `correct_option` from
  candidates; scoring happens server-side; one attempt per application is enforced by a unique
  constraint plus request guards.
- **Human decides, AI assists** — the system ranks and recommends; shortlist/hire/reject are
  always explicit recruiter actions.
- **Role checks at the middleware layer** — every recruiter route rejects candidates (403) and
  vice versa, independent of anything the frontend does.
- **Synchronous evaluation (MVP scope)** — the Groq call runs during the apply request for
  simplicity; the service is queue-ready (see Roadmap).

## Roadmap

Deliberately out of scope for the MVP, listed as next steps:

- Queued (async) AI evaluation with retry + a "re-evaluate" action
- Email notifications on stage changes
- Interview calendar scheduling
- Full HRMS records (documents, contracts, payroll)
- Multi-tenant organizations
- Structured resume parsing (experience/education fields)
- Analytics: time-to-hire, source tracking, funnel conversion rates

---

<div align="center">

Built by **Mudasir Mujtaba** for the Connect Marketing Communications software developer assignment —
Laravel · React · PostgreSQL · Groq

*where insights meet ideas!*

</div>
