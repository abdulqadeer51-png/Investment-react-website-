import {
  ArrowDownToLine,
  ArrowLeft,
  BarChart3,
  FileSpreadsheet,
  Inbox,
  LogOut,
  Menu,
  PackageCheck,
  Settings,
  ShieldCheck,
  Sprout,
  Users,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { BrandLogo } from '../components/BrandLogo'
import { useAuth } from '../context/AuthContext'

const ADMIN_NAV = [
  { to: '/admin', label: 'Analytics & Overview', icon: BarChart3, end: true },
  { to: '/admin/investments', label: 'Investment Requests', icon: Sprout },
  { to: '/admin/withdrawals', label: 'Withdrawal Requests', icon: ArrowDownToLine },
  { to: '/admin/packages', label: 'Manage Packages', icon: PackageCheck },
  { to: '/admin/users', label: 'Manage Users', icon: Users },
  { to: '/admin/transactions', label: 'Transaction Reports', icon: FileSpreadsheet },
  { to: '/admin/messages', label: 'Contact Inquiries', icon: Inbox },
  { to: '/admin/settings', label: 'Website Settings', icon: Settings },
]

export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { profile, signOut } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/admin/login')
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#081F17] text-white">
      <div className="flex h-18 items-center justify-between border-b border-gold-500/20 px-5">
        <Link to="/admin" onClick={() => setSidebarOpen(false)}>
          <BrandLogo variant="light" size="sm" subtitle="Admin Console" />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 text-forest-100 hover:bg-white/10 lg:hidden cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
        <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-gold-400/75">
          Farm Operations
        </p>
        {ADMIN_NAV.map((item) => {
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
                    ? 'bg-gradient-to-r from-gold-500/25 to-gold-500/5 text-gold-300 ring-1 ring-gold-400/40'
                    : 'text-forest-100/75 hover:bg-white/6 hover:text-white'
                }`
              }
            >
              <Icon className="h-4.5 w-4.5 shrink-0" />
              {item.label}
            </NavLink>
          )
        })}

        <div className="my-4 border-t border-white/10" />
        <Link
          to="/"
          className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-forest-100/70 hover:bg-white/6 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Public Website
        </Link>
      </nav>

      <div className="border-t border-gold-500/20 p-4">
        <div className="mb-3 flex items-center gap-2.5 rounded-xl bg-gold-500/10 px-3 py-2.5 ring-1 ring-gold-400/25">
          <ShieldCheck className="h-5 w-5 shrink-0 text-gold-400" />
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-gold-200">{profile?.full_name || 'Administrator'}</p>
            <p className="truncate text-[11px] text-forest-100/60">Verified Admin Role</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 px-3 py-2 text-xs font-bold text-forest-100 hover:bg-white/10 cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen bg-[#EEF3F0]">
      <aside className="hidden w-70 shrink-0 lg:block">{sidebarContent}</aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/60" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-10 w-72 max-w-[82vw]">{sidebarContent}</div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-gold-200/70 bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#DCE5DF] text-forest-900 lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-forest-900 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold-300">
                Admin
              </span>
              <span className="text-sm font-bold text-forest-950">Many Cow Farm Control Center</span>
            </div>
          </div>
          <p className="hidden text-xs font-medium text-slate-500 sm:block">
            All financial actions are atomic &amp; audit-logged
          </p>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
