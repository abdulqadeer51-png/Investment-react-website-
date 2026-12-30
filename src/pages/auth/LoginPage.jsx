import { AlertCircle, ArrowRight, Eye, EyeOff, Loader2, Lock } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { BrandLogo } from '../../components/BrandLogo'
import { useAuth } from '../../context/AuthContext'

export function LoginPage() {
  const { signIn, isSupabaseConfigured } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = location.state?.from?.pathname || '/dashboard'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { profile } = await signIn(email.trim(), password)
      toast.success('Signed in successfully.')
      if (profile?.role === 'admin' && redirectTo.startsWith('/admin')) {
        navigate(redirectTo, { replace: true })
      } else {
        navigate('/dashboard', { replace: true })
      }
    } catch (err) {
      setError(err.message || 'Invalid email or password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid min-h-[calc(100vh-4.5rem)] lg:grid-cols-2">
      {/* Left Branded Image */}
      <div className="relative hidden overflow-hidden bg-forest-950 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <img
          src="/images/hero-farm.jpg"
          alt="Many Cow Farm"
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-950 via-forest-900/65 to-forest-950/75" />
        <div className="relative">
          <Link to="/">
            <BrandLogo variant="light" size="md" />
          </Link>
        </div>
        <div className="relative max-w-md text-white">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-400">Investor Portal</p>
          <h2 className="font-display mt-3 text-3xl font-bold leading-snug">
            Track your cattle farm packages, daily ledger profits, and withdrawals securely.
          </h2>
          <p className="mt-3 text-sm text-forest-100/75">
            Protected by Supabase Authentication, PostgreSQL Row Level Security, and server-side financial accounting.
          </p>
        </div>
      </div>

      {/* Right Form */}
      <div className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md rounded-3xl border border-[#DCE5DF] bg-white p-7 shadow-lg sm:p-9">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-forest-50 text-forest-800 border border-forest-100">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-forest-950">Investor Sign In</h1>
          <p className="mt-1 text-sm text-slate-500">Access your personal Many Cow Farm dashboard.</p>

          {!isSupabaseConfigured && (
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Supabase keys are not configured yet. Copy <code>.env.example</code> to <code>.env</code> and{' '}
                <code>server/.env.example</code> to <code>server/.env</code> to enable authentication.
              </span>
            </div>
          )}

          {error && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="investor@example.com"
                className="w-full rounded-xl border border-[#DCE5DF] px-4 py-2.5 text-sm outline-none focus:border-forest-600 focus:ring-2 focus:ring-forest-600/15"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">Password</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-[#DCE5DF] py-2.5 pr-11 pl-4 text-sm outline-none focus:border-forest-600 focus:ring-2 focus:ring-forest-600/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-forest-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-forest-800 disabled:opacity-60 cursor-pointer"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {loading ? 'Signing in...' : 'Sign In to Dashboard'}
              {!loading && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-600">
            New to Many Cow Farm?{' '}
            <Link to="/register" className="font-bold text-forest-800 hover:underline">
              Create an account
            </Link>
          </p>
          <p className="mt-2 text-center text-[11px] text-slate-400">
            Administrator?{' '}
            <Link to="/admin/login" className="font-semibold text-gold-600 hover:underline">
              Use Admin Portal
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
