import { AlertCircle, ArrowRight, Loader2, UserPlus } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { BrandLogo } from '../../components/BrandLogo'
import { useAuth } from '../../context/AuthContext'

export function RegisterPage() {
  const { signUp, isSupabaseConfigured } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const selectedPackage = params.get('package')

  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '', confirmPassword: '' })
  const [acceptedRisk, setAcceptedRisk] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters long.')
      return
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (!acceptedRisk) {
      setError('Please acknowledge the investment risk disclosure and terms.')
      return
    }

    setLoading(true)
    try {
      const data = await signUp({
        email: form.email.trim(),
        password: form.password,
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
      })

      if (data?.session) {
        toast.success('Welcome to Many Cow Farm! Your account is ready.')
        navigate(selectedPackage ? `/dashboard/investments?package=${selectedPackage}` : '/dashboard')
      } else {
        toast.success('Account created! Please verify your email address before signing in.')
        navigate('/login')
      }
    } catch (err) {
      setError(err.message || 'Unable to create account.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid min-h-[calc(100vh-4.5rem)] lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-forest-950 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <img
          src="/images/modern-barn.jpg"
          alt="Modern dairy barn"
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-950 via-forest-900/65 to-forest-950/75" />
        <div className="relative">
          <Link to="/">
            <BrandLogo variant="light" size="md" />
          </Link>
        </div>
        <div className="relative max-w-md text-white">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-400">Join Many Cow Farm</p>
          <h2 className="font-display mt-3 text-3xl font-bold leading-snug">
            Transparent cattle farm participation starts with a verified account.
          </h2>
          <p className="mt-3 text-sm text-forest-100/75">
            Select a Starter, Silver, Gold, or Premium package once signed in and track every ledger entry cleanly.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md rounded-3xl border border-[#DCE5DF] bg-white p-7 shadow-lg sm:p-9">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-forest-50 text-forest-800 border border-forest-100">
            <UserPlus className="h-5 w-5" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-forest-950">Create Investor Account</h1>
          <p className="mt-1 text-sm text-slate-500">Secure registration powered by Supabase Auth.</p>

          {!isSupabaseConfigured && (
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>Configure your Supabase keys in <code>.env</code> and <code>server/.env</code> to register live users.</span>
            </div>
          )}

          {error && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">Full Name *</label>
              <input
                type="text"
                required
                minLength={2}
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="e.g. Muhammad Ahmed"
                className="w-full rounded-xl border border-[#DCE5DF] px-4 py-2.5 text-sm outline-none focus:border-forest-600 focus:ring-2 focus:ring-forest-600/15"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">Email *</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[#DCE5DF] px-4 py-2.5 text-sm outline-none focus:border-forest-600 focus:ring-2 focus:ring-forest-600/15"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">Phone *</label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="03XX-XXXXXXX"
                  className="w-full rounded-xl border border-[#DCE5DF] px-4 py-2.5 text-sm outline-none focus:border-forest-600 focus:ring-2 focus:ring-forest-600/15"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">Password *</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Min 8 characters"
                  className="w-full rounded-xl border border-[#DCE5DF] px-4 py-2.5 text-sm outline-none focus:border-forest-600 focus:ring-2 focus:ring-forest-600/15"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">Confirm *</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  placeholder="Repeat password"
                  className="w-full rounded-xl border border-[#DCE5DF] px-4 py-2.5 text-sm outline-none focus:border-forest-600 focus:ring-2 focus:ring-forest-600/15"
                />
              </div>
            </div>

            <label className="flex items-start gap-2.5 rounded-xl border border-gold-200 bg-gold-50/70 p-3 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={acceptedRisk}
                onChange={(e) => setAcceptedRisk(e.target.checked)}
                className="mt-0.5 accent-[#0F3D2E]"
              />
              <span>
                I understand that projected returns are estimates based on farm performance and are{' '}
                <strong>not guaranteed</strong>, and I have reviewed the{' '}
                <Link to="/risk-disclosure" className="font-bold text-forest-800 underline">
                  Risk Disclosure
                </Link>
                .
              </span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-forest-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-forest-800 disabled:opacity-60 cursor-pointer"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {loading ? 'Creating account...' : 'Create Account'}
              {!loading && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-forest-800 hover:underline">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
