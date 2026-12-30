import { ArrowDownToLine, ArrowRight, CheckCircle2, FileCheck2, Lock, ShieldCheck, Sprout, UserPlus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { RiskBanner } from '../../components/RiskBanner'

const TIMELINE = [
  {
    num: '01',
    icon: UserPlus,
    title: 'Register & Secure Your Account',
    desc: 'Create an investor account authenticated through Supabase Auth. Set your mobile number, city, and preferred payout details in Profile Settings.',
  },
  {
    num: '02',
    icon: Sprout,
    title: 'Select Package & Submit Investment Request',
    desc: 'Choose Starter, Silver, Gold, or Premium. Transfer the exact package amount to the verified farm account shown in your dashboard, enter your payment reference ID, and confirm the risk acknowledgment.',
  },
  {
    num: '03',
    icon: FileCheck2,
    title: 'Admin Verification & Activation',
    desc: 'Farm administrators verify the received deposit and approve your request. Upon approval, an atomic database transaction activates your investment, snapshots the exact rate and duration, and records it in the immutable ledger.',
  },
  {
    num: '04',
    icon: ShieldCheck,
    title: 'Daily Profit Tracking (Zero Duplicates)',
    desc: 'For each active investment day, the backend profit engine calculates daily profit strictly on the server. A database UNIQUE constraint on (investment_id, profit_date) guarantees no duplicate credits can ever occur.',
  },
  {
    num: '05',
    icon: ArrowDownToLine,
    title: 'Withdraw to Easypaisa, JazzCash, or Bank',
    desc: 'Submit a withdrawal request anytime your available balance meets the minimum threshold. Requested funds are safely reserved immediately while admin processes the payout through Pending → Approved → Processing → Completed.',
  },
]

export function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-forest-700">Step-by-Step Guide</p>
        <h1 className="font-display mt-2 text-4xl font-bold tracking-tight text-forest-950 sm:text-5xl">
          How Many Cow Farm Works
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
          Every stage of your investment lifecycle is verified server-side, recorded permanently, and visible in real time
          inside your personal investor dashboard.
        </p>
      </div>

      <div className="mt-14 space-y-5">
        {TIMELINE.map((step) => {
          const Icon = step.icon
          return (
            <div
              key={step.num}
              className="flex flex-col gap-5 rounded-3xl border border-[#DCE5DF] bg-white p-6 shadow-xs sm:flex-row sm:items-start sm:p-8"
            >
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-forest-900 text-gold-300 shadow-md">
                <Icon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-extrabold uppercase tracking-widest text-gold-600">Step {step.num}</p>
                <h2 className="mt-1 text-xl font-bold text-forest-950">{step.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.desc}</p>
              </div>
            </div>
          )
        })}
      </div>

      {/* Safeguards Panel */}
      <div className="mt-14 grid gap-6 md:grid-cols-3">
        <div className="rounded-2xl border border-[#DCE5DF] bg-forest-50 p-6">
          <Lock className="h-6 w-6 text-forest-800" />
          <h3 className="mt-3 text-sm font-bold text-forest-950">No Client-Side Balance Edits</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            Row Level Security blocks direct mutations from the browser. Only authenticated backend APIs and locked RPCs
            can modify financial balances.
          </p>
        </div>
        <div className="rounded-2xl border border-[#DCE5DF] bg-forest-50 p-6">
          <CheckCircle2 className="h-6 w-6 text-forest-800" />
          <h3 className="mt-3 text-sm font-bold text-forest-950">Automatic Refund Protection</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            If a withdrawal request is rejected by admin, reserved funds are atomically returned to your available
            balance with a refund ledger record.
          </p>
        </div>
        <div className="rounded-2xl border border-[#DCE5DF] bg-forest-50 p-6">
          <ShieldCheck className="h-6 w-6 text-forest-800" />
          <h3 className="mt-3 text-sm font-bold text-forest-950">Separate Admin Isolation</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            Administrative approvals and configuration live in an isolated portal protected by server-verified database
            role checks.
          </p>
        </div>
      </div>

      <RiskBanner className="mt-12" />

      <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Link
          to="/register"
          className="inline-flex items-center gap-2 rounded-xl bg-forest-900 px-7 py-3.5 text-sm font-bold text-white hover:bg-forest-800"
        >
          Open Investor Account
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          to="/packages"
          className="inline-flex items-center gap-2 rounded-xl border border-[#DCE5DF] bg-white px-7 py-3.5 text-sm font-bold text-forest-900 hover:bg-forest-50"
        >
          Compare Packages
        </Link>
      </div>
    </div>
  )
}
