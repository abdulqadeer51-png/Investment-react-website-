import { ArrowRight, Award, Eye, HeartPulse, Leaf, ShieldCheck, Sprout } from 'lucide-react'
import { Link } from 'react-router-dom'
import { RiskBanner } from '../../components/RiskBanner'

const VALUES = [
  {
    icon: HeartPulse,
    title: 'Animal Welfare First',
    desc: 'Spacious ventilated housing, fresh daily fodder rations, clean water systems, and scheduled veterinary checkups safeguard herd health.',
  },
  {
    icon: Leaf,
    title: 'Sustainable Fodder & Grazing',
    desc: 'Rotational green pasture management and nutrient-balanced silage help stabilize feed quality across seasonal cycles.',
  },
  {
    icon: Eye,
    title: 'Radical Ledger Transparency',
    desc: 'Investors receive clean, auditable records of approved investments, daily profit distributions, and withdrawal payouts.',
  },
  {
    icon: ShieldCheck,
    title: 'Disciplined Risk Governance',
    desc: 'We communicate projected estimates honestly rather than promising guaranteed returns, acknowledging agricultural realities upfront.',
  },
]

export function AboutPage() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-forest-950 py-20 text-white">
        <img
          src="/images/aerial-estate.jpg"
          alt="Aerial view of Many Cow Farm estate"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-950 via-forest-900/75 to-forest-950/80" />
        <div className="relative mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-400">About Our Farm</p>
          <h1 className="font-display mt-3 text-4xl font-bold tracking-tight sm:text-5xl">
            Modern Cattle Farming, Grounded in Real Operations
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-forest-100/85">
            Many Cow Farm bridges hands-on dairy agriculture with institutional-grade digital record keeping—giving
            investors honest visibility into farm participation and payout flows.
          </p>
        </div>
      </section>

      {/* Farm Inspection Story */}
      <section className="mx-auto max-w-7xl px-4 py-18 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <img
              src="/images/farm-care.jpg"
              alt="Farm manager inspecting healthy cattle in green pasture"
              className="aspect-[4/3] w-full rounded-3xl object-cover shadow-xl ring-1 ring-[#DCE5DF]"
            />
          </div>
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-100 px-3 py-1 text-xs font-bold text-forest-800">
              <Sprout className="h-3.5 w-3.5" /> Our Mission
            </span>
            <h2 className="font-display mt-4 text-3xl font-bold text-forest-950 sm:text-4xl">
              Connecting Responsible Capital to Productive Dairy Agriculture
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              Livestock farming is one of the most tangible sectors in the real economy, yet small and mid-sized
              participants rarely gain structured reporting, clear durations, and verifiable payout trails.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              Many Cow Farm was designed to replace informal agreements with a secure web platform powered by PostgreSQL
              ledger enforcement, role-isolated admin verification, and clear risk disclosures—so every rupee entering
              or leaving an investor&apos;s balance is fully traceable.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <div className="inline-flex items-center gap-2 rounded-xl border border-[#DCE5DF] bg-white px-4 py-2.5 text-xs font-bold text-forest-900">
                <Award className="h-4 w-4 text-gold-500" /> Structured Package Tiers
              </div>
              <div className="inline-flex items-center gap-2 rounded-xl border border-[#DCE5DF] bg-white px-4 py-2.5 text-xs font-bold text-forest-900">
                <ShieldCheck className="h-4 w-4 text-forest-600" /> Audited Admin Approvals
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Operating Values */}
      <section className="border-y border-[#DCE5DF] bg-white py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-forest-700">Operating Pillars</p>
            <h2 className="font-display mt-2 text-3xl font-bold text-forest-950 sm:text-4xl">
              How We Care for Herds &amp; Investors
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((val) => {
              const Icon = val.icon
              return (
                <div key={val.title} className="rounded-2xl border border-[#DCE5DF] bg-forest-50/40 p-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest-900 text-gold-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-forest-950">{val.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{val.desc}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Barn Gallery + Disclosure */}
      <section className="mx-auto max-w-7xl px-4 py-18 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 lg:grid-cols-2">
          <img
            src="/images/modern-barn.jpg"
            alt="Spotless dairy barn stalls"
            className="aspect-[4/3] w-full rounded-3xl object-cover shadow-lg"
          />
          <img
            src="/images/hero-farm.jpg"
            alt="Green pasture grazing"
            className="aspect-[4/3] w-full rounded-3xl object-cover shadow-lg"
          />
        </div>

        <RiskBanner className="mt-12" />

        <div className="mt-10 text-center">
          <Link
            to="/packages"
            className="inline-flex items-center gap-2 rounded-xl bg-forest-900 px-7 py-3.5 text-sm font-bold text-white hover:bg-forest-800"
          >
            View Investment Packages
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  )
}
