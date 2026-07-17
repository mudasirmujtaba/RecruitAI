import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../api'
import { ErrorNote, Spinner } from '../../components/ui'

export default function Jobs() {
  const [jobs, setJobs] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    api.get('/jobs').then((r) => setJobs(r.data)).catch(setError)
  }, [])

  if (error) return <ErrorNote error={error} />
  if (!jobs) return <Spinner />

  return (
    <>
      <div className="page-head">
        <h1>Job Openings</h1>
        <Link className="btn btn-primary" to="/jobs/create">+ New opening</Link>
      </div>
      <div className="stack">
        {jobs.map((job) => (
          <div className="card row-card" key={job.id}>
            <div>
              <h2>
                <Link to={`/jobs/${job.id}`}>{job.title}</Link>
              </h2>
              <p className="muted">
                {job.department || 'General'} · {job.applications_count} applicant{job.applications_count === 1 ? '' : 's'}
                {job.assessment ? ` · assessment: ${job.assessment.title}` : ' · no assessment yet'}
              </p>
            </div>
            <div className="row-side">
              <span className={`pill ${job.status === 'open' ? 'pill-open' : 'pill-closed'}`}>{job.status}</span>
              <Link className="btn btn-ghost" to={`/jobs/${job.id}/ranking`}>Ranking</Link>
              <Link className="btn btn-ghost" to={`/jobs/${job.id}`}>Manage</Link>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}
