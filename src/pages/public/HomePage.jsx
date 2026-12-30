import { motion } from 'framer-motion'
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  HeartPulse,
  Lock,
  ShieldCheck,
  Sprout,
  Wallet,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { PackageCard } from '../../components/PackageCard'
import { RiskBanner } from '../../components/RiskBanner'
import { useAuth } from '../../context/AuthContext'
import { usePlatform } from '../../context/PlatformContext'

const STEPS = [
  {
    step: '01',
    title: 'Create Investor Account',
    desc: 'Register securely in under two minutes with email authentication and set up your payout preferences.',
    icon: ClipboardCheck,
  },
  {
    step: '02',
    title: 'Choose a Farm Package',
    desc: 'Select Starter (Rs. 10,000), Silver (Rs. 25,000), Gold (Rs. 50,000), or Premium (Rs. 100,000) and submit payment reference.',
    icon: Sprout,
  },
  {
    step: '03',
    title: 'Track Daily Farm Profit*',
    desc: 'Once approved by farm admin, track verified daily profit ledger entries, active duration, and total earned.',
    icon: BarChart3,
  },
  {
    step: '04',
    title: 'Request Withdrawals',
    desc: 'Withdraw available earnings directly to Easypaisa, JazzCash, or any Pakistani bank account with live status tracking.',
    icon: Wallet,
  },
]

const PILLARS = [
  {
    title: 'Modern Dairy Operations',
    desc: 'Ventilated barns, balanced silage & fodder nutrition, and regular veterinary oversight across healthy dairy herds.',
    icon: HeartPulse,
  },
  {
    title: 'Zero Duplicate Credits',
    desc: 'Unique database constraints enforce that each active investment can receive at most one profit entry per calendar day.',
    icon: ShieldCheck,
  },
  {
    title: 'Server-Verified Accounting',
    desc: 'No client-side balance edits. Every deposit approval, profit credit, and withdrawal runs inside atomic PostgreSQL transactions.',
    icon: Lock,
  },
]

export function HomePage() {
  const { packages } = usePlatform()
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const handleInvest = (pkg) => {
    if (isAuthenticated) {
      navigate(`/dashboard/investments?package=${pkg.id}`)
    } else {
      navigate(`/register?package=${pkg.id}`)
    }
  }

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-forest-950 text-white">
        <img
          src="/images/hero-farm.jpg"
          alt="Many Cow Farm green dairy pasture at golden hour"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-950/95 via-forest-900/80 to-forest-950/45" />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-950 via-transparent to-transparent" />

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8 lg:py-32">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="lg:col-span-7"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/40 bg-gold-500/15 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-gold-300 backdrop-blur-sm">
                <Sprout className="h-3.5 w-3.5" /> Sustainable Livestock &amp; Dairy Platform
              </span>

              <h1 className="font-display mt-6 text-4xl font-bold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-6xl">
                Grow Your Portfolio With Real{' '}
                <span className="text-gold-400">Cattle Farming</span>
              </h1>

              <p className="mt-6 max-w-2xl text-base leading-relaxed text-forest-100/85 sm:text-lg">
                Many Cow Farm connects modern investors to professionally managed dairy cattle operations. Choose a
                structured farm package, monitor real-time daily ledger records, and manage payouts transparently through
                one secure dashboard.
              </p>

              <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
                <Link
                  to="/packages"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-gold-500 to-gold-400 px-7 py-3.5 text-sm font-extrabold text-forest-950 shadow-lg transition hover:from-gold-400 hover:to-gold-300"
                >
                  Explore Packages
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/how-it-works"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-7 py-3.5 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/20"
                >
                  How It Works
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-forest-100/80">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-gold-400" /> Admin-Verified Investments
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-gold-400" /> Easypaisa, JazzCash &amp; Bank
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-gold-400" /> Full Ledger Transparency
                </span>
              </div>
            </motion.div>

            {/* Clean Architectural Highlight Card (NO fake transactions!) */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.1 }}
              className="lg:col-span-5"
            >
              <div className="rounded-3xl border border-gold-400/25 bg-forest-950/75 p-6 shadow-2xl backdrop-blur-md sm:p-7">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-gold-400">
                      Available Tiers
                    </p>
                    <h2 className="text-lg font-bold text-white">Structured Farm Packages</h2>
                  </div>
                  <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300 ring-1 ring-emerald-400/30">
                    4 Plans Open
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  {packages.slice(0, 4).map((pkg) => (
                    <div
                      key={pkg.id}
                      className="rounded-2xl border border-white/10 bg-white/6 p-3.5 transition hover:border-gold-400/40"
                    >
                      <p className="text-xs font-semibold text-forest-100/75">{pkg.name.replace(' Package', '')}</p>
                      <p className="mt-1 text-lg font-extrabold text-white tabular-nums">
                        Rs. {Number(pkg.amount).toLocaleString('en-PK')}
                      </p>
                      <p className="mt-1 text-[11px] font-semibold text-gold-300 tabular-nums">
                        {pkg.daily_profit_rate}% daily* · {pkg.duration_days}d
                      </p>
                    </div>
                  ))}
                </div>

                <p className="mt-4 text-[11px] leading-relaxed text-forest-100/60">
                  *Rates shown are projected planning estimates configured by farm management and depend on actual
                  livestock and dairy performance. Returns are not guaranteed.
                </p>

                <Link
                  to={isAuthenticated ? '/dashboard' : '/register'}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-extrabold text-forest-950 transition hover:bg-forest-50"
                >
                  {isAuthenticated ? 'Open Investor Dashboard' : 'Create Free Account'}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Transparency Strip */}
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <RiskBanner compact />
      </section>

      {/* Investment Packages Grid */}
      <section className="mx-auto max-w-7xl px-4 py-18 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-forest-700">
              Investment Plans
            </p>
            <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-forest-950 sm:text-4xl">
              Choose Your Cattle Farm Package
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600">
              Every package includes clear duration, projected daily rate estimates, and complete ledger visibility in
              your personal dashboard.
            </p>
          </div>
          <Link
            to="/packages"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-forest-800 hover:text-forest-600"
          >
            Compare All Packages &amp; Calculator
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {packages.map((pkg) => (
            <PackageCard key={pkg.id} pkg={pkg} onInvest={handleInvest} />
          ))}
        </div>
      </section>

      {/* About / Modern Barn Split Section */}
      <section className="bg-white py-18 border-y border-[#DCE5DF]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="relative lg:col-span-6">
              <div className="overflow-hidden rounded-3xl shadow-xl ring-1 ring-[#DCE5DF]">
                <img
                  src="/images/modern-barn.jpg"
                  alt="Clean modern dairy cattle barn interior"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-4 sm:absolute sm:-bottom-6 sm:right-6 sm:left-6 sm:mt-0">
                <div className="rounded-2xl border border-gold-200 bg-white/95 p-4 shadow-lg backdrop-blur-sm">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-gold-600">Standards</p>
                  <p className="mt-1 text-sm font-extrabold text-forest-950">Veterinary-Monitored Herds</p>
                </div>
                <div className="rounded-2xl border border-forest-100 bg-forest-900/95 p-4 text-white shadow-lg backdrop-blur-sm">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-gold-300">Auditability</p>
                  <p className="mt-1 text-sm font-extrabold">Immutable Daily Ledger</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 lg:pl-6">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-forest-700">
                About Many Cow Farm
              </p>
              <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-forest-950 sm:text-4xl">
                Built on Ethical Livestock Care &amp; Financial Discipline
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
                Real agriculture requires patience, hygiene, and verifiable accounting. Our dairy facilities combine
                spacious ventilated stalls, structured fodder management, and continuous veterinary supervision with a
                modern digital platform engineered to eliminate opaque bookkeeping.
              </p>

              <div className="mt-8 space-y-5">
                {PILLARS.map((pillar) => {
                  const Icon = pillar.icon
                  return (
                    <div key={pillar.title} className="flex items-start gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-forest-50 text-forest-800 border border-forest-100">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-forest-950">{pillar.title}</h3>
                        <p className="mt-1 text-sm text-slate-600">{pillar.desc}</p>
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="mt-8">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 rounded-xl bg-forest-900 px-6 py-3 text-sm font-bold text-white transition hover:bg-forest-800"
                >
                  Explore Our Farm Facilities
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-forest-700">
            Simple &amp; Structured
          </p>
          <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-forest-950 sm:text-4xl">
            How Many Cow Farm Works
          </h2>
          <p className="mt-3 text-sm text-slate-600">
            From account verification to Easypaisa, JazzCash, or bank payout requests, every action is logged and
            reviewed transparently.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.step}
                className="relative rounded-3xl border border-[#DCE5DF] bg-white p-6 shadow-xs transition hover:shadow-md"
              >
                <span className="text-xs font-extrabold tracking-widest text-gold-600">STEP {item.step}</span>
                <div className="mt-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-900 text-gold-300">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-base font-bold text-forest-950">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            )
          })}
        </div>
      </section>

      {/* Final Aerial CTA */}
      <section className="relative overflow-hidden bg-forest-950 text-white">
        <img
          src="/images/aerial-estate.jpg"
          alt="Aerial sunrise view of modern cattle farm estate"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-950/92 via-forest-900/80 to-forest-950/88" />
        <div className="relative mx-auto max-w-5xl px-4 py-20 text-center sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-400">
            Begin Transparently
          </p>
          <h2 className="font-display mt-3 text-3xl font-bold tracking-tight sm:text-5xl">
            Ready to Explore Livestock Participation?
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-forest-100/85 sm:text-base">
            Review our complete risk disclosure, compare the four farm packages, and open your investor dashboard to
            manage requests with full ledger clarity.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-gold-500 to-gold-400 px-8 py-3.5 text-sm font-extrabold text-forest-950 shadow-lg hover:from-gold-400 hover:to-gold-300"
            >
              Create Investor Account
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-8 py-3.5 text-sm font-bold text-white backdrop-blur-sm hover:bg-white/20"
            >
              Speak With Farm Team
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
