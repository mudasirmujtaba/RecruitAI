import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api from '../../api'
import { ErrorNote, Spinner, StatusBadge } from '../../components/ui'

export default function Ranking() {
  const { id } = useParams()
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)

  const load = useCallback(() => {
    api.get(`/jobs/${id}/ranking`).then((r) => setData(r.data)).catch(setError)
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

  if (error && !data) return <ErrorNote error={error} />
  if (!data) return <Spinner />

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Ranking — {data.job.title}</h1>
          <p className="muted">Final score = 0.6 × AI fit (keyword fallback) + 0.4 × assessment score</p>
        </div>
        <Link className="btn btn-ghost" to={`/jobs/${id}`}>Back to opening</Link>
      </div>

      <ErrorNote error={error} />

      <div className="card table-card">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Candidate</th>
              <th>AI fit</th>
              <th>Keyword</th>
              <th>Test</th>
              <th>Final</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {data.applications.map((app, i) => (
              <tr key={app.id} className={i === 0 && app.final_score !== null ? 'top-rank' : ''}>
                <td className="rank-cell">{i + 1}</td>
                <td>
                  <strong>{app.candidate?.name}</strong>
                  <div className="muted small">{app.candidate?.email}</div>
                </td>
                <td>{app.ai_fit_score ?? '—'}</td>
                <td>{app.keyword_score ?? '—'}</td>
                <td>{app.assessment_score ?? '—'}</td>
                <td className="final-cell">{app.final_score !== null ? Math.round(app.final_score) : '—'}</td>
                <td><StatusBadge status={app.status} /></td>
                <td>
                  <div className="btn-row">
                    {['applied', 'evaluated', 'tested'].includes(app.status) && (
                      <button className="btn btn-sm btn-primary" onClick={() => onAction(app.id, 'shortlist')}>Shortlist</button>
                    )}
                    {['shortlisted', 'tested', 'evaluated'].includes(app.status) && (
                      <button className="btn btn-sm btn-primary" onClick={() => onAction(app.id, 'move-interview')}>Interview</button>
                    )}
                    {app.status === 'interview' && (
                      <button className="btn btn-sm btn-success" onClick={() => onAction(app.id, 'hire')}>Hire</button>
                    )}
                    {!['rejected', 'hired'].includes(app.status) && (
                      <button className="btn btn-sm btn-danger-ghost" onClick={() => onAction(app.id, 'reject')}>Reject</button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {data.applications.length === 0 && (
              <tr><td colSpan={8} className="muted">No applications yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  )
}
