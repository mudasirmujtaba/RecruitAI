import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './AuthContext'
import Layout from './components/Layout'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/recruiter/Dashboard'
import Jobs from './pages/recruiter/Jobs'
import JobCreate from './pages/recruiter/JobCreate'
import JobDetail from './pages/recruiter/JobDetail'
import Ranking from './pages/recruiter/Ranking'
import TaskBoard from './pages/recruiter/TaskBoard'
import Openings from './pages/candidate/Openings'
import Apply from './pages/candidate/Apply'
import MyApplications from './pages/candidate/MyApplications'
import TakeTest from './pages/candidate/TakeTest'

function Protected({ children, recruiterOnly, candidateOnly }) {
  const { user, isRecruiter } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (recruiterOnly && !isRecruiter) return <Navigate to="/openings" replace />
  if (candidateOnly && isRecruiter) return <Navigate to="/dashboard" replace />
  return <Layout>{children}</Layout>
}

export default function App() {
  const { user, isRecruiter } = useAuth()
  const home = !user ? '/login' : isRecruiter ? '/dashboard' : '/openings'

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/dashboard" element={<Protected recruiterOnly><Dashboard /></Protected>} />
      <Route path="/jobs" element={<Protected recruiterOnly><Jobs /></Protected>} />
      <Route path="/jobs/create" element={<Protected recruiterOnly><JobCreate /></Protected>} />
      <Route path="/jobs/:id" element={<Protected recruiterOnly><JobDetail /></Protected>} />
      <Route path="/jobs/:id/ranking" element={<Protected recruiterOnly><Ranking /></Protected>} />
      <Route path="/tasks" element={<Protected recruiterOnly><TaskBoard /></Protected>} />

      <Route path="/openings" element={<Protected candidateOnly><Openings /></Protected>} />
      <Route path="/openings/:id/apply" element={<Protected candidateOnly><Apply /></Protected>} />
      <Route path="/my-applications" element={<Protected candidateOnly><MyApplications /></Protected>} />
      <Route path="/assessment/:applicationId" element={<Protected candidateOnly><TakeTest /></Protected>} />

      <Route path="*" element={<Navigate to={home} replace />} />
    </Routes>
  )
}
