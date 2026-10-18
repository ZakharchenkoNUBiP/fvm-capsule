import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './lib/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
import Home from './pages/Home'
import Auth from './pages/Auth'
import Cabinet from './pages/Cabinet'
import Bank from './pages/Bank'
import Rules from './pages/Rules'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/bank" element={<Bank />} />
            <Route path="/rules" element={<Rules />} />
            <Route path="/auth" element={<Auth />} />
            <Route
              path="/cabinet"
              element={<ProtectedRoute><Cabinet /></ProtectedRoute>}
            />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}