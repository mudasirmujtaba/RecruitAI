import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../api'
import { ErrorNote, Spinner, StatusBadge } from '../../components/ui'

export default function MyApplications() {
  const [apps, setApps] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    api.get('/my/applications').then((r) => setApps(r.data)).catch(setError)
  }, [])

  if (error) return <ErrorNote error={error} />
  if (!apps) return <Spinner />

  return (
    <>
      <div className="page-head">
        <h1>My Applications</h1>
      </div>
      {apps.length === 0 && (
        <p className="muted">
          You haven't applied yet. <Link to="/openings">Browse open positions</Link>.
        </p>
      )}
      <div className="stack">
        {apps.map((app) => {
          const hasTest = !!app.job_opening?.assessment
          const testDone = !!app.attempt
          const canTakeTest = hasTest && !testDone && !['rejected', 'hired'].includes(app.status)
          return (
            <div className="card row-card" key={app.id}>
              <div>
                <h2>{app.job_opening?.title}</h2>
                <p className="muted">
                  Applied {new Date(app.created_at).toLocaleDateString()}
                  {app.job_opening?.department ? ` · ${app.job_opening.department}` : ''}
                </p>
                {testDone && (
                  <p className="muted">
                    Assessment completed {new Date(app.attempt.completed_at).toLocaleDateString()} — under review
                  </p>
                )}
                {app.tasks?.length > 0 && (
                  <div className="task-list">
                    <strong>Onboarding tasks</strong>
                    {app.tasks.map((t) => (
                      <div key={t.id} className="task-line">
                        <span className={`dot dot-${t.status}`} /> {t.title}
                        {t.due_date && <em> · due {new Date(t.due_date).toLocaleDateString()}</em>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="row-side">
                <StatusBadge status={app.status} />
                {canTakeTest && (
                  <Link className="btn btn-primary" to={`/assessment/${app.id}`}>
                    Take assessment
                  </Link>
                )}
                {hasTest && !testDone && ['rejected', 'hired'].includes(app.status) && (
                  <span className="muted">Assessment closed</span>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}
