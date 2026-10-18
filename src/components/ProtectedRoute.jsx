import { Navigate } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext'

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="p-20 text-center text-muted">Завантаження…</div>
  if (!user) return <Navigate to="/auth" replace />
  return children
}