import { Calculator } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PackageCard } from '../../components/PackageCard'
import { RiskBanner } from '../../components/RiskBanner'
import { useAuth } from '../../context/AuthContext'
import { usePlatform } from '../../context/PlatformContext'
import { formatPercent, formatPKR, roundMoney } from '../../lib/format'

export function PackagesPage() {
  const { packages } = usePlatform()
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [selectedId, setSelectedId] = useState(packages[0]?.id || '')
  const [units, setUnits] = useState(1)

  const selectedPkg = packages.find((p) => p.id === selectedId) || packages[2] || packages[0]
  const calcCapital = selectedPkg ? roundMoney(Number(selectedPkg.amount) * units) : 0
  const calcDaily = selectedPkg ? roundMoney((calcCapital * Number(selectedPkg.daily_profit_rate)) / 100) : 0
  const calcTotalProfit = selectedPkg ? roundMoney(calcDaily * Number(selectedPkg.duration_days)) : 0
  const calcTotalReturn = roundMoney(calcCapital + calcTotalProfit)

  const handleInvest = (pkg) => {
    if (isAuthenticated) {
      navigate(`/dashboard/investments?package=${pkg.id}`)
    } else {
      navigate(`/register?package=${pkg.id}`)
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-forest-700">Farm Packages</p>
        <h1 className="font-display mt-2 text-4xl font-bold tracking-tight text-forest-950 sm:text-5xl">
          Structured Livestock Investment Plans
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
          Compare all four configurable farm tiers below. Rates and durations are controlled transparently from the
          Admin Console and snapshotted onto each approved investment contract.
        </p>
      </div>

      <RiskBanner className="mt-8" />

      {/* Cards Grid */}
      <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {packages.map((pkg) => (
          <PackageCard key={pkg.id} pkg={pkg} onInvest={handleInvest} />
        ))}
      </div>

      {/* Comparison Table */}
      <div className="mt-16 overflow-hidden rounded-3xl border border-[#DCE5DF] bg-white shadow-sm">
        <div className="border-b border-[#DCE5DF] bg-forest-50/70 px-6 py-4">
          <h2 className="text-base font-bold text-forest-950">Side-by-Side Package Comparison</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-white text-xs font-bold uppercase tracking-wider text-slate-500">
                <th className="px-6 py-3.5">Package</th>
                <th className="px-6 py-3.5">Capital</th>
                <th className="px-6 py-3.5">Daily Rate*</th>
                <th className="px-6 py-3.5">Est. Daily Profit*</th>
                <th className="px-6 py-3.5">Duration</th>
                <th className="px-6 py-3.5">Total Projected Return*</th>
                <th className="px-6 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {packages.map((pkg) => {
                const daily =
                  pkg.estimated_daily_profit ?? roundMoney((Number(pkg.amount) * Number(pkg.daily_profit_rate)) / 100)
                const totalReturn =
                  pkg.total_projected_return ?? roundMoney(Number(pkg.amount) + daily * Number(pkg.duration_days))
                return (
                  <tr key={pkg.id} className="hover:bg-forest-50/35">
                    <td className="px-6 py-4 font-bold text-forest-950">{pkg.name}</td>
                    <td className="px-6 py-4 font-semibold tabular-nums">{formatPKR(pkg.amount)}</td>
                    <td className="px-6 py-4 font-semibold text-forest-700 tabular-nums">
                      {formatPercent(pkg.daily_profit_rate)}
                    </td>
                    <td className="px-6 py-4 tabular-nums">{formatPKR(daily, { decimals: daily % 1 === 0 ? 0 : 2 })}</td>
                    <td className="px-6 py-4 tabular-nums">{pkg.duration_days} Days</td>
                    <td className="px-6 py-4 font-extrabold text-forest-900 tabular-nums">{formatPKR(totalReturn)}</td>
                    <td className="px-6 py-4 capitalize text-xs font-bold text-emerald-700">{pkg.status}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Interactive Illustrative Calculator */}
      {selectedPkg && (
        <div className="mt-14 overflow-hidden rounded-3xl border border-gold-200 bg-gradient-to-br from-forest-950 via-forest-900 to-forest-950 p-6 text-white shadow-xl sm:p-10">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-gold-500/20 px-3 py-1 text-xs font-bold text-gold-300 ring-1 ring-gold-400/35">
                <Calculator className="h-3.5 w-3.5" /> Illustrative Projection Calculator
              </div>
              <h2 className="font-display mt-3 text-2xl font-bold sm:text-3xl">Estimate Projected Farm Returns</h2>
              <p className="mt-2 text-xs leading-relaxed text-forest-100/75 sm:text-sm">
                Adjust package tier and number of allocations below to preview illustrative projections. Remember: actual
                earnings depend on real farm performance and are not guaranteed.
              </p>

              <div className="mt-6 space-y-5">
                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-gold-300">
                    Select Package
                  </label>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {packages.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setSelectedId(p.id)}
                        className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition cursor-pointer ${
                          selectedPkg.id === p.id
                            ? 'border-gold-400 bg-gold-500 text-forest-950'
                            : 'border-white/15 bg-white/8 text-white hover:bg-white/15'
                        }`}
                      >
                        {p.name.replace(' Package', '')}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label className="text-xs font-bold uppercase tracking-wider text-gold-300">
                      Number of Allocations
                    </label>
                    <span className="rounded-lg bg-white/10 px-2.5 py-0.5 text-xs font-bold tabular-nums">
                      {units} × {formatPKR(selectedPkg.amount)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={units}
                    onChange={(e) => setUnits(Number(e.target.value))}
                    className="w-full accent-[#D9B056]"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 lg:col-span-6">
              <div className="rounded-2xl border border-white/10 bg-white/8 p-5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-forest-100/70">Total Capital</p>
                <p className="mt-2 text-2xl font-extrabold tabular-nums">{formatPKR(calcCapital)}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/8 p-5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-forest-100/70">Est. Daily Profit*</p>
                <p className="mt-2 text-2xl font-extrabold text-gold-300 tabular-nums">
                  {formatPKR(calcDaily, { decimals: calcDaily % 1 === 0 ? 0 : 2 })}
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/8 p-5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-forest-100/70">
                  Projected Profit ({selectedPkg.duration_days}d)*
                </p>
                <p className="mt-2 text-2xl font-extrabold text-emerald-300 tabular-nums">
                  {formatPKR(calcTotalProfit)}
                </p>
              </div>
              <div className="rounded-2xl border border-gold-400/40 bg-gold-500/15 p-5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-gold-200">Total Projected Return*</p>
                <p className="mt-2 text-2xl font-extrabold text-gold-300 tabular-nums">
                  {formatPKR(calcTotalReturn)}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
