import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import PublicNav from '../components/PublicNav.jsx'
import PasswordField from '../components/PasswordField.jsx'

export default function SignupPage() {
  const { register, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (isAuthenticated) {
    return <Navigate to="/app/dashboard" replace />
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (password !== confirm) {
      setError('Passwords do not match')
      return
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }
    setLoading(true)
    try {
      await register({ name, email, password })
      navigate('/app/dashboard', { replace: true })
    } catch (err) {
      const data = err.response?.data
      const msg =
        data?.message ||
        (Array.isArray(data?.details) && data.details[0]) ||
        'Unable to create account'
      setError(msg)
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

        <div className="relative w-full max-w-[480px] animate-fade-in-scale">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Create your account</h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              You&apos;ll get an <span className="font-semibold text-slate-800">employee</span> workspace to log
              work and view your dashboard. Managers and admins are assigned by your organization.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white/85 p-8 shadow-card-lg backdrop-blur-xl ring-1 ring-white/60">
            <form onSubmit={onSubmit} className="space-y-5">
              <div>
                <label className="ui-label" htmlFor="reg-name">
                  Full name
                </label>
                <input
                  id="reg-name"
                  type="text"
                  autoComplete="name"
                  className="ui-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jane Doe"
                  required
                  aria-required="true"
                />
              </div>
              <div>
                <label className="ui-label" htmlFor="reg-email">
                  Work email
                </label>
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  className="ui-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  required
                  aria-required="true"
                />
              </div>
              <div>
                <label className="ui-label" htmlFor="reg-password">
                  Password
                </label>
                <PasswordField
                  id="reg-password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  required
                  minLength={8}
                />
                <p className="mt-1.5 text-xs text-slate-500">At least 8 characters.</p>
              </div>
              <div>
                <label className="ui-label" htmlFor="reg-confirm">
                  Confirm password
                </label>
                <PasswordField
                  id="reg-confirm"
                  autoComplete="new-password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="Re-enter your password"
                  required
                  minLength={8}
                />
              </div>
              {error && <div className="ui-alert-error">{error}</div>}
              <button type="submit" disabled={loading} className="ui-btn-primary w-full py-3.5">
                {loading ? (
                  <span className="inline-flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Creating account…
                  </span>
                ) : (
                  'Create account'
                )}
              </button>
            </form>
          </div>

          <p className="mt-8 text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-brand-600 transition-colors hover:text-brand-700">
              Log in
            </Link>
          </p>
          <p className="mt-4 text-center">
            <Link to="/" className="text-sm font-medium text-slate-500 transition-colors hover:text-slate-800">
              ← Back to home
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
