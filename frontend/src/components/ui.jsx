import logo from '../assets/connect-logo.png'

export function Brand({ light }) {
  return (
    <span className={`brand ${light ? 'brand-light' : ''}`}>
      <img className="brand-img" src={logo} alt="Connect — where insights meet ideas!" />
    </span>
  )
}

const STATUS_LABELS = {
  applied: 'Applied',
  evaluated: 'AI Evaluated',
  tested: 'Tested',
  shortlisted: 'Shortlisted',
  interview: 'Interview',
  rejected: 'Rejected',
  hired: 'Hired',
}

export function StatusBadge({ status }) {
  return <span className={`badge badge-${status}`}>{STATUS_LABELS[status] || status}</span>
}

export function ScoreBar({ value, label }) {
  if (value === null || value === undefined) {
    return (
      <div className="score">
        <span className="score-label">{label}</span>
        <span className="score-empty">—</span>
      </div>
    )
  }
  const tone = value >= 70 ? 'high' : value >= 40 ? 'mid' : 'low'
  return (
    <div className="score">
      <span className="score-label">{label}</span>
      <div className="score-track">
        <div className={`score-fill score-${tone}`} style={{ width: `${Math.min(100, value)}%` }} />
      </div>
      <span className="score-value">{Math.round(value)}</span>
    </div>
  )
}

export function Spinner({ text = 'Loading…' }) {
  return <div className="spinner-wrap"><span className="spinner" /> {text}</div>
}

export function ErrorNote({ error }) {
  if (!error) return null
  const msg =
    error.response?.data?.message ||
    (typeof error.response?.data === 'string' ? error.response.data : null) ||
    error.message ||
    'Something went wrong.'
  return <div className="error-note">{msg}</div>
}
