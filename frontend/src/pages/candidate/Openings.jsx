import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../api'
import { ErrorNote, Spinner } from '../../components/ui'

const MAX_SKILLS = 4

export default function Openings() {
  const [jobs, setJobs] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    api.get('/openings').then((r) => setJobs(r.data)).catch(setError)
  }, [])

  if (error) return <ErrorNote error={error} />
  if (!jobs) return <Spinner />

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Open Positions</h1>
          <p className="muted">{jobs.length} open role{jobs.length === 1 ? '' : 's'}</p>
        </div>
      </div>
      {jobs.length === 0 && <p className="muted">No open positions right now — check back soon.</p>}
      <div className="job-grid">
        {jobs.map((job) => {
          const skills = job.required_skills.split(',').map((s) => s.trim()).filter(Boolean)
          return (
            <div className="card job-card" key={job.id}>
              <div className="job-card-head">
                <h2>{job.title}</h2>
                {job.department && <span className="pill">{job.department}</span>}
              </div>
              <p className="muted clamp-2">{job.description}</p>
              <div className="skill-row">
                {skills.slice(0, MAX_SKILLS).map((s) => (
                  <span className="skill" key={s}>{s}</span>
                ))}
                {skills.length > MAX_SKILLS && (
                  <span className="skill skill-more">+{skills.length - MAX_SKILLS}</span>
                )}
              </div>
              <div className="job-card-foot">
                <span className="muted small">
                  Posted {new Date(job.created_at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}
                </span>
                {job.has_applied ? (
                  <span className="applied-note">✓ Applied</span>
                ) : (
                  <Link className="btn btn-primary btn-sm" to={`/openings/${job.id}/apply`}>
                    Apply
                  </Link>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}
