import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import { Brand } from './ui'

export default function Layout({ children }) {
  const { user, isRecruiter, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const links = isRecruiter
    ? [
        ['/dashboard', 'Dashboard'],
        ['/jobs', 'Job Openings'],
        ['/tasks', 'Task Board'],
      ]
    : [
        ['/openings', 'Openings'],
        ['/my-applications', 'My Applications'],
      ]

  return (
    <div className="shell">
      <header className="topbar">
        <div className="topbar-inner">
          <Brand />
          <nav className="nav">
            {links.map(([to, label]) => (
              <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="topbar-user">
            <span className="avatar" aria-hidden="true">{user.name.charAt(0).toUpperCase()}</span>
            <span className="user-chip">
              <strong>{user.name}</strong>
              <em>{user.role}</em>
            </span>
            <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
              Sign out
            </button>
          </div>
        </div>
      </header>
      <main className="content">{children}</main>
    </div>
  )
}
