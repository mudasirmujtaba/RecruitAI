import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api from '../../api'
import { ErrorNote, ScoreBar, Spinner, StatusBadge } from '../../components/ui'

const EMPTY_Q = { question: '', option_a: '', option_b: '', option_c: '', option_d: '', correct_option: 'a' }

function AssessmentBuilder({ job, onSaved }) {
  const existing = job.assessment
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState(existing?.title || `${job.title} Assessment`)
  const [questions, setQuestions] = useState(
    existing?.questions?.length
      ? existing.questions.map((q) => ({
          question: q.question,
          option_a: q.option_a,
          option_b: q.option_b,
          option_c: q.option_c,
          option_d: q.option_d,
          correct_option: q.correct_option || 'a',
        }))
      : [{ ...EMPTY_Q }],
  )
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  const setQ = (i, key) => (e) => {
    const next = [...questions]
    next[i] = { ...next[i], [key]: e.target.value }
    setQuestions(next)
  }

  const save = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await api.post(`/jobs/${job.id}/assessment`, { title, questions })
      setOpen(false)
      onSaved()
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  if (!open) {
    return (
      <div className="card">
        <div className="card-top">
          <h3>Assessment</h3>
          <button className="btn btn-ghost" onClick={() => setOpen(true)}>
            {existing ? 'Edit assessment' : '+ Create assessment'}
          </button>
        </div>
        <p className="muted">
          {existing
            ? `"${existing.title}" — ${existing.questions.length} question(s). Candidates take it after applying.`
            : 'No assessment yet. Candidates can only be ranked on AI fit score until you add one.'}
        </p>
      </div>
    )
  }

  return (
    <form className="card form" onSubmit={save}>
      <h3>{existing ? 'Edit assessment' : 'Create assessment'}</h3>
      <p className="muted">Saving replaces the whole question set for this opening.</p>
      <ErrorNote error={error} />
      <label>
        Title
        <input value={title} onChange={(e) => setTitle(e.target.value)} required />
      </label>
      {questions.map((q, i) => (
        <fieldset className="q-block" key={i}>
          <legend>Question {i + 1}</legend>
          <label>
            Question text
            <textarea rows={2} value={q.question} onChange={setQ(i, 'question')} required />
          </label>
          <div className="option-grid">
            {['a', 'b', 'c', 'd'].map((opt) => (
              <label key={opt}>
                Option {opt.toUpperCase()}
                <input value={q[`option_${opt}`]} onChange={setQ(i, `option_${opt}`)} required />
              </label>
            ))}
          </div>
          <div className="q-foot">
            <label className="inline">
              Correct answer
              <select value={q.correct_option} onChange={setQ(i, 'correct_option')}>
                {['a', 'b', 'c', 'd'].map((o) => (
                  <option key={o} value={o}>{o.toUpperCase()}</option>
                ))}
              </select>
            </label>
            {questions.length > 1 && (
              <button type="button" className="btn btn-danger-ghost" onClick={() => setQuestions(questions.filter((_, j) => j !== i))}>
                Remove
              </button>
            )}
          </div>
        </fieldset>
      ))}
      <div className="btn-row">
        <button type="button" className="btn btn-ghost" onClick={() => setQuestions([...questions, { ...EMPTY_Q }])}>
          + Add question
        </button>
        <button className="btn btn-primary" disabled={busy}>
          {busy ? 'Saving…' : 'Save assessment'}
        </button>
        <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>
          Cancel
        </button>
      </div>
    </form>
  )
}

function ApplicantCard({ app, onAction }) {
  const [expanded, setExpanded] = useState(false)
  const act = (action) => () => onAction(app.id, action)

  return (
    <div className="card applicant">
      <div className="applicant-head">
        <div>
          <h3>{app.candidate?.name}</h3>
          <p className="muted">{app.candidate?.email} · applied {new Date(app.created_at).toLocaleDateString()}</p>
        </div>
        <StatusBadge status={app.status} />
      </div>

      <div className="score-grid">
        <ScoreBar value={app.ai_fit_score} label="AI fit" />
        <ScoreBar value={app.keyword_score} label="Keyword match" />
        <ScoreBar value={app.assessment_score} label="Assessment" />
        <ScoreBar value={app.final_score} label="Final" />
      </div>

      {app.ai_summary && (
        <p className="ai-summary">
          <strong>AI:</strong> {app.ai_summary}
          {app.ai_recommendation && <span className={`rec rec-${app.ai_recommendation}`}>{app.ai_recommendation}</span>}
        </p>
      )}
      {(app.ai_matched_skills?.length > 0 || app.ai_missing_skills?.length > 0) && (
        <div className="skill-row">
          {app.ai_matched_skills?.map((s) => <span className="skill skill-match" key={`m-${s}`}>✓ {s}</span>)}
          {app.ai_missing_skills?.map((s) => <span className="skill skill-miss" key={`x-${s}`}>✗ {s}</span>)}
        </div>
      )}

      <div className="btn-row">
        <button className="btn btn-ghost" onClick={() => setExpanded(!expanded)}>
          {expanded ? 'Hide cover letter' : 'Cover letter'}
        </button>
        <a className="btn btn-ghost" href="#resume" onClick={(e) => { e.preventDefault(); downloadResume(app.id) }}>
          Resume PDF
        </a>
        {['applied', 'evaluated', 'tested'].includes(app.status) && (
          <button className="btn btn-primary" onClick={act('shortlist')}>Shortlist</button>
        )}
        {['shortlisted', 'tested', 'evaluated'].includes(app.status) && (
          <button className="btn btn-primary" onClick={act('move-interview')}>Move to interview</button>
        )}
        {app.status === 'interview' && (
          <button className="btn btn-success" onClick={act('hire')}>Hire</button>
        )}
        {!['rejected', 'hired'].includes(app.status) && (
          <button className="btn btn-danger-ghost" onClick={act('reject')}>Reject</button>
        )}
      </div>

      {expanded && <p className="cover-letter">{app.cover_letter_text || 'No cover letter.'}</p>}
    </div>
  )
}

function EditJobForm({ job, onSaved, onCancel }) {
  const [form, setForm] = useState({
    title: job.title,
    department: job.department || '',
    description: job.description,
    requirements: job.requirements,
    required_skills: job.required_skills,
  })
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  const save = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await api.patch(`/jobs/${job.id}`, form)
      onSaved()
    } catch (err) {
      setError(err)
      setBusy(false)
    }
  }

  return (
    <form className="card form" onSubmit={save}>
      <h3>Edit opening</h3>
      <ErrorNote error={error} />
      <label>
        Title
        <input value={form.title} onChange={set('title')} required />
      </label>
      <label>
        Department
        <input value={form.department} onChange={set('department')} />
      </label>
      <label>
        Description
        <textarea rows={4} value={form.description} onChange={set('description')} required />
      </label>
      <label>
        Requirements (one per line)
        <textarea rows={5} value={form.requirements} onChange={set('requirements')} required />
      </label>
      <label>
        Required skills (comma-separated — used by the AI evaluation; keep it to the 5–8 core skills)
        <input value={form.required_skills} onChange={set('required_skills')} required />
      </label>
      <div className="btn-row">
        <button className="btn btn-primary" disabled={busy}>
          {busy ? 'Saving…' : 'Save changes'}
        </button>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  )
}

async function downloadResume(appId) {
  const res = await api.get(`/applications/${appId}/resume`, { responseType: 'blob' })
  const url = URL.createObjectURL(res.data)
  const a = document.createElement('a')
  a.href = url
  a.download = `resume-${appId}.pdf`
  a.click()
  URL.revokeObjectURL(url)
}

export default function JobDetail() {
  const { id } = useParams()
  const [job, setJob] = useState(null)
  const [error, setError] = useState(null)
  const [editing, setEditing] = useState(false)

  const load = useCallback(() => {
    api.get(`/jobs/${id}`).then((r) => setJob(r.data)).catch(setError)
  }, [id])

  useEffect(() => { load() }, [load])

  const onAction = async (appId, action) => {
    try {
      await api.post(`/applications/${appId}/${action}`)
      load()
    } catch (err) {
      setError(err)
    }
  }

  if (error && !job) return <ErrorNote error={error} />
  if (!job) return <Spinner />

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{job.title}</h1>
          <p className="muted">{job.department || 'General'} · {job.applications.length} applicant(s)</p>
        </div>
        <div className="btn-row">
          <Link className="btn btn-ghost" to={`/jobs/${id}/ranking`}>View ranking</Link>
          <button className="btn btn-ghost" onClick={() => setEditing(!editing)}>
            {editing ? 'Cancel edit' : 'Edit opening'}
          </button>
          <button
            className="btn btn-ghost"
            onClick={async () => {
              await api.patch(`/jobs/${id}`, { status: job.status === 'open' ? 'closed' : 'open' })
              load()
            }}
          >
            {job.status === 'open' ? 'Close opening' : 'Reopen'}
          </button>
        </div>
      </div>

      <ErrorNote error={error} />

      {editing && (
        <EditJobForm
          job={job}
          onSaved={() => { setEditing(false); load() }}
          onCancel={() => setEditing(false)}
        />
      )}

      <div className="card">
        <h3>Role details</h3>
        <p className="muted pre-line">{job.description}</p>
        <h3>Requirements</h3>
        <p className="muted pre-line">{job.requirements}</p>
        <div className="skill-row">
          {job.required_skills.split(',').map((s) => <span className="skill" key={s}>{s.trim()}</span>)}
        </div>
      </div>

      <AssessmentBuilder job={job} onSaved={load} />

      <h2 className="section-title">Applicants</h2>
      {job.applications.length === 0 && <p className="muted">No applications yet.</p>}
      <div className="stack">
        {job.applications.map((app) => (
          <ApplicantCard key={app.id} app={app} onAction={onAction} />
        ))}
      </div>
    </>
  )
}
