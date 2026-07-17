import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../../api'
import { ErrorNote, Spinner } from '../../components/ui'

export default function Apply() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [job, setJob] = useState(null)
  const [resume, setResume] = useState(null)
  const [coverLetter, setCoverLetter] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api.get(`/openings/${id}`).then((r) => setJob(r.data)).catch(setError)
  }, [id])

  const submit = async (e) => {
    e.preventDefault()
    if (!resume) return
    setBusy(true)
    setError(null)
    const form = new FormData()
    form.append('resume', resume)
    form.append('cover_letter_text', coverLetter)
    try {
      await api.post(`/openings/${id}/apply`, form)
      navigate('/my-applications')
    } catch (err) {
      setError(err)
      setBusy(false)
    }
  }

  if (!job) return error ? <ErrorNote error={error} /> : <Spinner />

  return (
    <div className="narrow">
      <div className="page-head">
        <h1>Apply — {job.title}</h1>
      </div>
      <div className="card">
        <h3>About this role</h3>
        <p className="muted">{job.description}</p>
        <h3>Requirements</h3>
        <p className="muted pre-line">{job.requirements}</p>
        <div className="skill-row">
          {job.required_skills.split(',').map((s) => (
            <span className="skill" key={s}>{s.trim()}</span>
          ))}
        </div>
      </div>
      <form className="card form" onSubmit={submit}>
        <ErrorNote error={error} />
        <label>
          Resume (PDF, max 5 MB)
          <input type="file" accept="application/pdf" onChange={(e) => setResume(e.target.files[0])} required />
        </label>
        <label>
          Cover letter
          <textarea
            rows={7}
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
            placeholder="Tell us why you're a great fit for this role…"
            required
          />
        </label>
        <button className="btn btn-primary" disabled={busy}>
          {busy ? 'Submitting & running AI evaluation…' : 'Submit application'}
        </button>
        {busy && <p className="muted">Your resume is being parsed and evaluated — this can take a few seconds.</p>}
      </form>
    </div>
  )
}
