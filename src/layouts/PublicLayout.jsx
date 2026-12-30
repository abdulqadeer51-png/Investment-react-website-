import { AnimatePresence, motion } from 'framer-motion'
import { Mail, MapPin, Menu, Phone, ShieldCheck, X } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { BrandLogo } from '../components/BrandLogo'
import { useAuth } from '../context/AuthContext'
import { usePlatform } from '../context/PlatformContext'

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Farm' },
  { to: '/packages', label: 'Packages' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/faq', label: 'FAQ' },
  { to: '/contact', label: 'Contact' },
]

export function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { isAuthenticated, isAdmin } = useAuth()
  const { settings } = usePlatform()
  const info = settings?.platform_info || {}

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F9F7]">
      {/* Sticky Navigation */}
      <header className="sticky top-0 z-40 border-b border-[#DCE5DF]/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" onClick={() => setMobileOpen(false)}>
            <BrandLogo variant="dark" size="sm" />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-forest-50 text-forest-900'
                      : 'text-slate-600 hover:bg-forest-50/60 hover:text-forest-900'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-2.5 lg:flex">
            {isAuthenticated ? (
              <>
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="rounded-xl border border-gold-300 bg-gold-50 px-4 py-2 text-sm font-bold text-gold-600 transition hover:bg-gold-100"
                  >
                    Admin Panel
                  </Link>
                )}
                <Link
                  to="/dashboard"
                  className="rounded-xl bg-forest-900 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-forest-800"
                >
                  Dashboard
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-xl px-4 py-2 text-sm font-bold text-forest-900 transition hover:bg-forest-50"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="rounded-xl bg-gradient-to-r from-forest-900 to-forest-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:from-forest-800 hover:to-forest-600"
                >
                  Start Investing
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#DCE5DF] text-forest-900 lg:hidden cursor-pointer"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden border-t border-[#DCE5DF] bg-white lg:hidden"
            >
              <div className="space-y-1 px-4 py-4">
                {NAV_LINKS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `block rounded-xl px-4 py-2.5 text-sm font-semibold ${
                        isActive ? 'bg-forest-50 text-forest-900' : 'text-slate-700 hover:bg-slate-50'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
                <div className="mt-3 flex flex-col gap-2 border-t border-slate-100 pt-3">
                  {isAuthenticated ? (
                    <Link
                      to={isAdmin ? '/admin' : '/dashboard'}
                      onClick={() => setMobileOpen(false)}
                      className="rounded-xl bg-forest-900 px-4 py-2.5 text-center text-sm font-bold text-white"
                    >
                      Open {isAdmin ? 'Admin Panel' : 'Dashboard'}
                    </Link>
                  ) : (
                    <>
                      <Link
                        to="/login"
                        onClick={() => setMobileOpen(false)}
                        className="rounded-xl border border-forest-200 px-4 py-2.5 text-center text-sm font-bold text-forest-900"
                      >
                        Login
                      </Link>
                      <Link
                        to="/register"
                        onClick={() => setMobileOpen(false)}
                        className="rounded-xl bg-forest-900 px-4 py-2.5 text-center text-sm font-bold text-white"
                      >
                        Create Account
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-forest-800 bg-forest-950 text-forest-100/85">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-4">
              <BrandLogo variant="light" size="md" />
              <p className="text-sm leading-relaxed text-forest-100/70">
                A transparent, professionally managed livestock and dairy farming investment platform built with
                institutional-grade ledger integrity.
              </p>
              <div className="inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-gold-500/10 px-3 py-1 text-xs font-semibold text-gold-300">
                <ShieldCheck className="h-3.5 w-3.5" /> Server-Verified Financial Ledger
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-gold-400">Platform</h4>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li><Link to="/about" className="hover:text-white">About Our Farm</Link></li>
                <li><Link to="/packages" className="hover:text-white">Investment Packages</Link></li>
                <li><Link to="/how-it-works" className="hover:text-white">How It Works</Link></li>
                <li><Link to="/faq" className="hover:text-white">Frequently Asked Questions</Link></li>
                <li><Link to="/contact" className="hover:text-white">Contact Support</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-gold-400">Investor Access</h4>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li><Link to="/login" className="hover:text-white">Investor Login</Link></li>
                <li><Link to="/register" className="hover:text-white">Create Investor Account</Link></li>
                <li><Link to="/dashboard" className="hover:text-white">User Dashboard</Link></li>
                <li><Link to="/risk-disclosure" className="hover:text-white">Risk Disclosure &amp; Terms</Link></li>
                <li><Link to="/admin/login" className="text-gold-300/90 hover:text-gold-200">Admin Portal</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-gold-400">Farm Office</h4>
              <ul className="mt-4 space-y-3 text-sm text-forest-100/75">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                  <span>{info.address || 'District Sahiwal, Punjab, Pakistan'}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-gold-400" />
                  <span>{info.support_phone || '+92 300 0000000'}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-gold-400" />
                  <span>{info.support_email || 'support@manycowfarm.com'}</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 rounded-2xl border border-white/10 bg-white/5 p-4 text-xs leading-relaxed text-forest-100/70">
            <strong className="text-gold-300">Important Risk Notice:</strong>{' '}
            {settings?.risk_disclosure?.banner ||
              'All projected daily profits and package returns are estimates based on farm planning models and depend on actual livestock and dairy farm performance. Returns are not guaranteed.'}
          </div>

          <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-forest-100/55 sm:flex-row">
            <p>© {new Date().getFullYear()} {info.name || 'Many Cow Farm'}. All rights reserved.</p>
            <div className="flex items-center gap-4">
              <Link to="/risk-disclosure" className="hover:text-white">Terms &amp; Risk Disclosure</Link>
              <Link to="/contact" className="hover:text-white">Support</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
