import {
  ArrowDownToLine,
  ArrowUpRight,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Shield,
  Sprout,
  TrendingUp,
  UserCog,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { BrandLogo } from '../components/BrandLogo'
import { useAuth } from '../context/AuthContext'

const USER_NAV = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/dashboard/investments', label: 'Investments', icon: Sprout },
  { to: '/dashboard/profits', label: 'Daily Profits', icon: TrendingUp },
  { to: '/dashboard/withdrawals', label: 'Withdrawals', icon: ArrowDownToLine },
  { to: '/dashboard/profile', label: 'Profile Settings', icon: UserCog },
]

export function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { profile, isAdmin, signOut } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-forest-950 text-white">
      <div className="flex h-18 items-center justify-between border-b border-white/10 px-5">
        <Link to="/" onClick={() => setSidebarOpen(false)}>
          <BrandLogo variant="light" size="sm" subtitle="Investor Portal" />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 text-forest-100 hover:bg-white/10 lg:hidden cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-5">
        <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-forest-100/45">
          My Portfolio
        </p>
        {USER_NAV.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-gradient-to-r from-forest-700 to-forest-800 text-gold-300 shadow-sm ring-1 ring-gold-400/25'
                    : 'text-forest-100/75 hover:bg-white/8 hover:text-white'
                }`
              }
            >
              <Icon className="h-4.5 w-4.5 shrink-0" />
              {item.label}
            </NavLink>
          )
        })}

        <div className="my-4 border-t border-white/10" />
        <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-forest-100/45">
          Explore
        </p>
        <Link
          to="/packages"
          className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-forest-100/75 hover:bg-white/8 hover:text-white"
        >
          <Package className="h-4.5 w-4.5 shrink-0" />
          Browse Packages
          <ArrowUpRight className="ml-auto h-3.5 w-3.5 opacity-60" />
        </Link>
        {isAdmin && (
          <Link
            to="/admin"
            className="flex items-center gap-3 rounded-xl border border-gold-500/30 bg-gold-500/10 px-3.5 py-2.5 text-sm font-bold text-gold-300 hover:bg-gold-500/20"
          >
            <Shield className="h-4.5 w-4.5 shrink-0" />
            Switch to Admin Panel
          </Link>
        )}
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="mb-3 flex items-center gap-3 rounded-xl bg-white/6 px-3 py-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold-500/20 text-sm font-extrabold text-gold-300 ring-1 ring-gold-400/40">
            {(profile?.full_name || profile?.email || 'U').charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-white">{profile?.full_name || 'Investor'}</p>
            <p className="truncate text-[11px] text-forest-100/60">{profile?.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 px-3 py-2 text-xs font-bold text-forest-100 transition hover:bg-white/10 cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen bg-[#F3F7F4]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-68 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-forest-950/60 backdrop-blur-xs" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-10 w-72 max-w-[82vw]">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#DCE5DF] bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#DCE5DF] text-forest-900 lg:hidden cursor-pointer"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-xs font-semibold text-slate-500">Investor Dashboard</p>
              <p className="text-sm font-bold text-forest-950">
                Welcome back, {profile?.full_name?.split(' ')[0] || 'Investor'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/dashboard/investments"
              className="hidden rounded-xl bg-forest-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-forest-800 sm:inline-flex"
            >
              + New Investment
            </Link>
            <Link
              to="/dashboard/withdrawals"
              className="rounded-xl border border-gold-300 bg-gold-50 px-3.5 py-2 text-xs font-bold text-gold-600 transition hover:bg-gold-100"
            >
              Withdraw
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
