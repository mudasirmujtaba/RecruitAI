import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../api'
import { ErrorNote, Spinner, StatusBadge } from '../../components/ui'

const ICONS = {
  briefcase: 'M8 6V5a3 3 0 0 1 3-3h2a3 3 0 0 1 3 3v1h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3Zm2-1a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v1h-4V5Z',
  users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 9a7 7 0 0 1 14 0v1H2v-1Zm15.5-9.5a3.5 3.5 0 1 0-2.6-5.85 6 6 0 0 1 .35 5.79c.66.04 1.44.06 2.25.06ZM22 20v1h-4v-1a8.94 8.94 0 0 0-1.53-5A5.5 5.5 0 0 1 22 20Z',
  star: 'M12 2.5l2.9 5.88 6.5.94-4.7 4.58 1.1 6.47L12 17.32l-5.8 3.05 1.1-6.47-4.7-4.58 6.5-.94L12 2.5Z',
  chat: 'M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z',
  check: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-1.2 13.6-3.6-3.6 1.4-1.4 2.2 2.2 4.6-4.6 1.4 1.4-6 6Z',
  clipboard: 'M9 2h6a2 2 0 0 1 2 2h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2-2Zm0 3H7v1h10V5h-2a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2Zm-1 6h8v2H8v-2Zm0 4h6v2H8v-2Z',
}

function StatIcon({ path }) {
  return (
    <span className="stat-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d={path} /></svg>
    </span>
  )
}

const FUNNEL = [
  ['applicants', 'Applicants'],
  ['evaluated', 'AI Evaluated'],
  ['tested', 'Tested'],
  ['shortlisted', 'Shortlisted'],
  ['interview', 'Interview'],
  ['hired', 'Hired'],
]

const STATS = [
  ['openings', 'Open positions', ICONS.briefcase],
  ['applicants', 'Total applicants', ICONS.users],
  ['shortlisted', 'Shortlisted', ICONS.star],
  ['interview', 'In interview', ICONS.chat],
  ['hired', 'Hired', ICONS.check],
  ['tasks_open', 'Open tasks', ICONS.clipboard],
]

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    api.get('/dashboard').then((r) => setStats(r.data)).catch(setError)
  }, [])

  if (error) return <ErrorNote error={error} />
  if (!stats) return <Spinner />

  const max = Math.max(1, ...FUNNEL.map(([k]) => stats[k]))

  return (
    <>
      <div className="page-head">
        <div>
          <h1>HR Dashboard</h1>
          <p className="muted">Recruitment & onboarding overview</p>
        </div>
        <Link className="btn btn-primary" to="/jobs/create">+ New opening</Link>
      </div>

      <div className="stat-grid">
        {STATS.map(([key, label, icon]) => (
          <div className="stat" key={key}>
            <StatIcon path={icon} />
            <div>
              <span className="stat-num">{stats[key]}</span>
              <span className="stat-label">{label}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="two-col">
        <div className="card">
          <h3>Hiring funnel</h3>
          <div className="funnel">
            {FUNNEL.map(([key, label]) => (
              <div className="funnel-row" key={key}>
                <span className="funnel-label">{label}</span>
                <div className="funnel-track">
                  <div className="funnel-fill" style={{ width: `${(stats[key] / max) * 100}%` }} />
                </div>
                <span className="funnel-num">{stats[key]}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3>Recent applications</h3>
          {stats.recent_applications.length === 0 && <p className="muted">Nothing yet.</p>}
          {stats.recent_applications.map((app) => (
            <div className="recent-row" key={app.id}>
              <div>
                <strong>{app.candidate?.name}</strong>
                <span className="muted"> → {app.job_opening?.title}</span>
              </div>
              <div className="recent-side">
                {app.final_score !== null && <span className="mini-score">{Math.round(app.final_score)}</span>}
                <StatusBadge status={app.status} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
