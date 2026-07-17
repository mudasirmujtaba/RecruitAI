import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../api'
import { ErrorNote } from '../../components/ui'

export default function JobCreate() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    title: '',
    department: '',
    description: '',
    requirements: '',
    required_skills: '',
  })
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const { data } = await api.post('/jobs', form)
      navigate(`/jobs/${data.id}`)
    } catch (err) {
      setError(err)
      setBusy(false)
    }
  }

  return (
    <div className="narrow">
      <div className="page-head">
        <h1>New Job Opening</h1>
      </div>
      <form className="card form" onSubmit={submit}>
        <ErrorNote error={error} />
        <label>
          Title
          <input value={form.title} onChange={set('title')} required autoFocus placeholder="e.g. Laravel Backend Developer" />
        </label>
        <label>
          Department
          <input value={form.department} onChange={set('department')} placeholder="e.g. Engineering" />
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
          Required skills (comma-separated — used by the AI evaluation & keyword matching)
          <input value={form.required_skills} onChange={set('required_skills')} required placeholder="PHP, Laravel, PostgreSQL, REST API, Git" />
        </label>
        <button className="btn btn-primary" disabled={busy}>
          {busy ? 'Creating…' : 'Create opening'}
        </button>
      </form>
    </div>
  )
}
