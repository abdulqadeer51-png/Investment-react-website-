import { Loader2, ShieldAlert } from 'lucide-react'
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function FullPageLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F6F9F7]">
      <div className="flex items-center gap-3 rounded-2xl border border-[#DCE5DF] bg-white px-6 py-4 shadow-sm">
        <Loader2 className="h-5 w-5 animate-spin text-forest-700" />
        <span className="text-sm font-semibold text-forest-900">Verifying secure session...</span>
      </div>
    </div>
  )
}

export function RequireUser() {
  const { isAuthenticated, loading } = useAuth()
  const location = useLocation()

  if (loading) return <FullPageLoader />
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />
  return <Outlet />
}

export function RequireAdmin() {
  const { isAuthenticated, isAdmin, loading } = useAuth()
  const location = useLocation()

  if (loading) return <FullPageLoader />
  if (!isAuthenticated) return <Navigate to="/admin/login" state={{ from: location }} replace />
  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-forest-950 p-6">
        <div className="max-w-md rounded-3xl border border-gold-500/30 bg-forest-900 p-8 text-center text-white shadow-2xl">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-300 ring-1 ring-rose-400/30">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <h1 className="text-xl font-bold">Administrator Access Required</h1>
          <p className="mt-2 text-sm text-forest-100/75">
            Your account does not hold administrator privileges. The admin panel is strictly isolated from standard
            investor accounts and enforced server-side.
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Link
              to="/dashboard"
              className="rounded-xl bg-gold-500 px-5 py-2.5 text-sm font-bold text-forest-950 hover:bg-gold-400"
            >
              Go to Investor Dashboard
            </Link>
            <Link
              to="/"
              className="rounded-xl border border-white/20 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
            >
              Return Home
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return <Outlet />
}
