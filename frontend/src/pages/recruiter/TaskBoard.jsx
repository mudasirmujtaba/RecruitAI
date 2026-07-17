import { useCallback, useEffect, useState } from 'react'
import api from '../../api'
import { ErrorNote, Spinner } from '../../components/ui'

const COLUMNS = [
  ['todo', 'To do'],
  ['in_progress', 'In progress'],
  ['done', 'Done'],
]

export default function TaskBoard() {
  const [tasks, setTasks] = useState(null)
  const [candidates, setCandidates] = useState([])
  const [error, setError] = useState(null)
  const [form, setForm] = useState({ application_id: '', title: '', description: '', due_date: '' })
  const [showForm, setShowForm] = useState(false)

  const load = useCallback(async () => {
    try {
      const [tasksRes, jobsRes] = await Promise.all([api.get('/tasks'), api.get('/jobs')])
      setTasks(tasksRes.data)
      // Interview/hired applications across all jobs are valid task targets.
      const jobs = await Promise.all(jobsRes.data.map((j) => api.get(`/jobs/${j.id}`)))
      const apps = jobs.flatMap((r) =>
        r.data.applications
          .filter((a) => ['interview', 'hired', 'shortlisted'].includes(a.status))
          .map((a) => ({ id: a.id, label: `${a.candidate?.name} — ${r.data.title} (${a.status})` })),
      )
      setCandidates(apps)
    } catch (err) {
      setError(err)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const createTask = async (e) => {
    e.preventDefault()
    setError(null)
    try {
      await api.post('/tasks', {
        ...form,
        application_id: Number(form.application_id),
        due_date: form.due_date || null,
        description: form.description || null,
      })
      setForm({ application_id: '', title: '', description: '', due_date: '' })
      setShowForm(false)
      load()
    } catch (err) {
      setError(err)
    }
  }

  const moveTask = async (task, status) => {
    try {
      await api.patch(`/tasks/${task.id}/status`, { status })
      load()
    } catch (err) {
      setError(err)
    }
  }

  const removeTask = async (task) => {
    try {
      await api.delete(`/tasks/${task.id}`)
      load()
    } catch (err) {
      setError(err)
    }
  }

  if (error && !tasks) return <ErrorNote error={error} />
  if (!tasks) return <Spinner />

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Task Board</h1>
          <p className="muted">Interview & onboarding tasks for shortlisted candidates</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ New task'}
        </button>
      </div>

      <ErrorNote error={error} />

      {showForm && (
        <form className="card form" onSubmit={createTask}>
          <label>
            Candidate (shortlisted / interview / hired)
            <select
              value={form.application_id}
              onChange={(e) => setForm({ ...form, application_id: e.target.value })}
              required
            >
              <option value="">Select a candidate…</option>
              {candidates.map((c) => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
          </label>
          <label>
            Title
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required placeholder="e.g. Schedule technical interview" />
          </label>
          <label>
            Description
            <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </label>
          <label>
            Due date
            <input type="date" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} />
          </label>
          <button className="btn btn-primary">Create task</button>
        </form>
      )}

      <div className="board">
        {COLUMNS.map(([status, label]) => (
          <div className="board-col" key={status}>
            <h3 className="board-col-title">
              {label} <span className="count">{tasks.filter((t) => t.status === status).length}</span>
            </h3>
            {tasks.filter((t) => t.status === status).map((task) => (
              <div className="card task-card" key={task.id}>
                <strong>{task.title}</strong>
                {task.description && <p className="muted small">{task.description}</p>}
                <p className="muted small">
                  {task.application?.candidate?.name} · {task.application?.job_opening?.title}
                  {task.due_date && <> · due {new Date(task.due_date).toLocaleDateString()}</>}
                </p>
                <div className="btn-row">
                  {status !== 'todo' && <button className="btn btn-sm btn-ghost" onClick={() => moveTask(task, status === 'done' ? 'in_progress' : 'todo')}>←</button>}
                  {status !== 'done' && <button className="btn btn-sm btn-primary" onClick={() => moveTask(task, status === 'todo' ? 'in_progress' : 'done')}>→</button>}
                  <button className="btn btn-sm btn-danger-ghost" onClick={() => removeTask(task)}>✕</button>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </>
  )
}
