import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Eye, EyeOff, Lock, Mail, ShieldCheck, AlertCircle, CheckCircle2 } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export default function AdminLoginPage() {
  const { user, loading, login } = useAuth()
  const navigate = useNavigate()

  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const [forgotMode, setForgotMode] = useState(false)
  const [resetEmail, setResetEmail] = useState('')
  const [resetMessage, setResetMessage] = useState('')
  const [resetError, setResetError] = useState('')
  const [resetSubmitting, setResetSubmitting] = useState(false)

  useEffect(() => {
    if (!loading && user) {
      navigate('/admin', { replace: true })
    }
  }, [user, loading, navigate])

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    if (!identifier.trim() || !password) {
      setError('Please enter your email/username and password.')
      return
    }
    setSubmitting(true)
    try {
      await login({ identifier, password, rememberMe })
      navigate('/admin', { replace: true })
    } catch (err) {
      setError(err.message || 'Authentication failed.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleForgotPassword = async (e) => {
    e.preventDefault()
    setResetError('')
    setResetMessage('')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resetEmail.trim())) {
      setResetError('Please enter a valid administrator email address.')
      return
    }
    setResetSubmitting(true)
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: resetEmail.trim() }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Request failed.')
      setResetMessage(data.message)
    } catch (err) {
      setResetError(err.message)
    } finally {
      setResetSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3E4095] hover:text-[#DF292E] transition-colors mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Public Website</span>
        </Link>

        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
          <div className="bg-[#1E2052] px-8 py-6 text-white flex items-center gap-4 border-b-4 border-[#DF292E]">
            <div className="bg-white p-2 rounded-xl shrink-0">
              <img
                src="/images/dyp-logo.png"
                alt="Dr. D. Y. Patil Educational Federation"
                className="h-12 w-auto object-contain"
              />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                Dr. D. Y. Patil Educational Federation
              </div>
              <h1 className="text-xl font-extrabold tracking-tight">
                HR &amp; CMS Admin Portal
              </h1>
            </div>
          </div>

          <div className="p-8">
            {forgotMode ? (
              <form onSubmit={handleForgotPassword} className="space-y-5" noValidate>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Reset Administrator Password</h2>
                  <p className="text-xs text-slate-600 mt-1">
                    Enter your authorized administrator email address to initiate a password reset.
                  </p>
                </div>

                {resetError && (
                  <div className="p-3 rounded-lg bg-[#FDF2F2] border border-[#DF292E]/30 text-xs text-[#B91C21] flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{resetError}</span>
                  </div>
                )}

                {resetMessage && (
                  <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{resetMessage}</span>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                    Administrator Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      placeholder="hr@dypatilef.com"
                      className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={resetSubmitting}
                  className="w-full py-3 rounded-lg bg-[#3E4095] text-white font-bold text-sm hover:bg-[#2B2D6E] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {resetSubmitting ? 'Submitting...' : 'Request Password Reset'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setForgotMode(false)
                    setResetMessage('')
                    setResetError('')
                  }}
                  className="w-full text-center text-xs font-semibold text-slate-600 hover:text-[#3E4095] cursor-pointer"
                >
                  Return to Sign In
                </button>
              </form>
            ) : (
              <form onSubmit={handleLogin} className="space-y-5" noValidate>
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 bg-[#EEF0FA] px-3 py-2 rounded-lg">
                  <ShieldCheck className="w-4 h-4 text-[#3E4095] shrink-0" />
                  <span>Authorized HR &amp; Institutional Administrators Only</span>
                </div>

                {error && (
                  <div className="p-3 rounded-lg bg-[#FDF2F2] border border-[#DF292E]/30 text-xs text-[#B91C21] flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                    Email Address or Username *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      autoComplete="username"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="Enter your email or username"
                      className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                    Password *
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-10 pr-11 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3E4095]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 text-[#3E4095] focus:ring-[#3E4095]"
                    />
                    <span>Remember me (7 days)</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => setForgotMode(true)}
                    className="text-xs font-semibold text-[#3E4095] hover:text-[#DF292E] transition-colors cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-lg bg-[#DF292E] text-white font-bold text-sm shadow-md hover:bg-[#B91C21] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting ? 'Signing In...' : 'Sign In to Admin Dashboard'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
