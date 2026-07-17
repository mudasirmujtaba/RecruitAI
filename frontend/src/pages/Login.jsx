import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import { Brand, ErrorNote } from '../components/ui'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const user = await login(email, password)
      navigate(user.role === 'candidate' ? '/openings' : '/dashboard')
    } catch (err) {
      setError(err)
      setBusy(false)
    }
  }

  return (
    <div className="auth-page">
      <aside className="auth-hero">
        <Brand light />
        <div className="auth-hero-body">
          <h1>Smarter hiring, from application to onboarding.</h1>
          <p>AI-driven candidate evaluation, assessments and ranked shortlists — in one place.</p>
        </div>
      </aside>

      <div className="auth-form-wrap">
        <form className="auth-form" onSubmit={submit}>
          <div className="auth-form-brand"><Brand /></div>
          <h2>Sign in</h2>
          <p className="muted">Enter your credentials to continue</p>
          <ErrorNote error={error} />
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
             
              required
              autoFocus
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
             
              required
            />
          </label>
          <button className="btn btn-primary btn-block" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
          <p className="auth-alt">
            New candidate? <Link to="/register">Create an account</Link>
          </p>
        </form>
      </div>
    </div>
  )
}
