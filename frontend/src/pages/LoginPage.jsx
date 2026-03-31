import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import PublicNav from '../components/PublicNav.jsx'
import PasswordField from '../components/PasswordField.jsx'

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (isAuthenticated) {
    const to = location.state?.from?.pathname || '/app/dashboard'
    return <Navigate to={to} replace />
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email, password)
      navigate('/app/dashboard', { replace: true })
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to sign in')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-surface-50 via-white to-brand-50/30">
      <PublicNav />

      <div className="login-bg relative flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12 sm:px-6">
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute -left-32 top-1/4 h-96 w-96 rounded-full bg-brand-400/20 blur-3xl" />
          <div className="absolute -right-24 bottom-1/4 h-80 w-80 rounded-full bg-sky-400/15 blur-3xl" />
        </div>

        <div className="relative w-full max-w-[440px] animate-fade-in-scale">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Welcome back</h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Sign in to log work, view dashboards, and access team intelligence.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white/85 p-8 shadow-card-lg backdrop-blur-xl ring-1 ring-white/60">
            <form onSubmit={onSubmit} className="space-y-6">
              <div>
                <label className="ui-label" htmlFor="email">
                  Work email
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="username"
                  className="ui-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  required
                  aria-required="true"
                />
              </div>
              <div>
                <label className="ui-label" htmlFor="password">
                  Password
                </label>
                <PasswordField
                  id="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                />
              </div>
              {error && <div className="ui-alert-error">{error}</div>}
              <button type="submit" disabled={loading} className="ui-btn-primary w-full py-3.5">
                {loading ? (
                  <span className="inline-flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Signing in…
                  </span>
                ) : (
                  'Continue to app'
                )}
              </button>
            </form>
          </div>

          <p className="mt-8 text-center text-sm text-slate-600">
            New here?{' '}
            <Link to="/signup" className="font-semibold text-brand-600 transition-colors hover:text-brand-700">
              Create an account
            </Link>
          </p>
          <p className="mt-4 text-center">
            <Link to="/" className="text-sm font-medium text-slate-500 transition-colors hover:text-slate-800">
              ← Back to home
            </Link>
          </p>

          <p className="mt-8 rounded-xl border border-slate-200/80 bg-white/50 px-4 py-3 text-center text-xs leading-relaxed text-slate-500 backdrop-blur-sm">
            <span className="font-semibold text-slate-600">Demo:</span> alice@workintel.com / ChangeMe!123 ·
            manager@workintel.com for manager tools
          </p>
        </div>
      </div>
    </div>
  )
}
