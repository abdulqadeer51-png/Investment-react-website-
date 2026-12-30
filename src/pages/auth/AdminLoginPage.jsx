import { ArrowLeft, Loader2, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { BrandLogo } from '../../components/BrandLogo'
import { useAuth } from '../../context/AuthContext'

export function AdminLoginPage() {
  const { signIn, signOut } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { profile } = await signIn(email.trim(), password)
      if (profile?.role !== 'admin') {
        await signOut()
        setError('Access denied: this account does not have administrator privileges.')
        return
      }
      toast.success('Authenticated to Admin Control Center.')
      navigate('/admin', { replace: true })
    } catch (err) {
      setError(err.message || 'Authentication failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#081F17] p-4">
      <div className="w-full max-w-md rounded-3xl border border-gold-500/30 bg-forest-950 p-8 text-white shadow-2xl">
        <div className="flex flex-col items-center text-center">
          <BrandLogo variant="light" size="md" subtitle="Admin Authentication" />
          <div className="mt-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-gold-500/15 text-gold-300 ring-1 ring-gold-400/40">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight">Admin Portal Sign In</h1>
          <p className="mt-1.5 text-xs text-forest-100/70">
            Authorized farm administrators only. Role verification is enforced server-side.
          </p>
        </div>

        {error && (
          <div className="mt-5 rounded-xl border border-rose-400/35 bg-rose-500/15 px-4 py-3 text-xs font-semibold text-rose-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-gold-300">Admin Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@manycowfarm.com"
              className="w-full rounded-xl border border-white/15 bg-white/8 px-4 py-2.5 text-sm text-white placeholder:text-white/35 outline-none focus:border-gold-400"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold text-gold-300">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter administrator password"
              className="w-full rounded-xl border border-white/15 bg-white/8 px-4 py-2.5 text-sm text-white placeholder:text-white/35 outline-none focus:border-gold-400"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-gold-500 to-gold-400 px-5 py-3 text-sm font-extrabold text-forest-950 transition hover:from-gold-400 hover:to-gold-300 disabled:opacity-60 cursor-pointer"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {loading ? 'Verifying Admin Role...' : 'Access Admin Console'}
          </button>
        </form>

        <div className="mt-6 border-t border-white/10 pt-5 text-center">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-100/70 hover:text-white">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Public Website
          </Link>
        </div>
      </div>
    </div>
  )
}
