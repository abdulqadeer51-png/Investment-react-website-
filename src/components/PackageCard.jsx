import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react'
import { formatPercent, formatPKR } from '../lib/format'
import { StatusBadge } from './StatusBadge'

export function PackageCard({ pkg, onInvest, actionLabel = 'Invest Now' }) {
  const isFeatured = Boolean(pkg.is_featured)
  const isInactive = pkg.status !== 'active'
  const projectedDaily =
    pkg.estimated_daily_profit ?? Number(((Number(pkg.amount) * Number(pkg.daily_profit_rate)) / 100).toFixed(2))
  const totalProfit = pkg.total_projected_profit ?? Number((projectedDaily * Number(pkg.duration_days)).toFixed(2))
  const totalReturn = pkg.total_projected_return ?? Number((Number(pkg.amount) + totalProfit).toFixed(2))
  const highlights = Array.isArray(pkg.highlights) ? pkg.highlights : []

  return (
    <div
      className={`relative flex flex-col overflow-hidden rounded-3xl transition duration-300 hover:-translate-y-1 ${
        isFeatured
          ? 'bg-gradient-to-b from-forest-900 via-forest-900 to-forest-950 text-white gold-ring'
          : 'border border-[#DCE5DF] bg-white text-forest-950 shadow-sm hover:shadow-xl'
      }`}
    >
      {isFeatured && (
        <div className="absolute top-0 right-0 left-0 h-1.5 bg-gradient-to-r from-gold-600 via-gold-400 to-gold-600" />
      )}

      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <div className="flex items-start justify-between gap-2">
          <div>
            {isFeatured && (
              <span className="mb-2 inline-flex items-center gap-1 rounded-full bg-gold-500/20 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-gold-300 ring-1 ring-gold-400/40">
                <Sparkles className="h-3 w-3" /> Most Popular
              </span>
            )}
            <h3 className={`text-xl font-bold tracking-tight ${isFeatured ? 'text-white' : 'text-forest-950'}`}>
              {pkg.name}
            </h3>
          </div>
          <StatusBadge status={pkg.status} />
        </div>

        <p className={`mt-2 text-sm leading-relaxed ${isFeatured ? 'text-forest-100/80' : 'text-slate-600'}`}>
          {pkg.description}
        </p>

        <div className={`mt-6 rounded-2xl p-4 ${isFeatured ? 'bg-white/8 ring-1 ring-white/10' : 'bg-forest-50 border border-forest-100'}`}>
          <p className={`text-[11px] font-semibold uppercase tracking-wider ${isFeatured ? 'text-gold-300' : 'text-forest-700'}`}>
            Investment Amount
          </p>
          <p className={`mt-1 text-3xl font-extrabold tracking-tight tabular-nums ${isFeatured ? 'text-white' : 'text-forest-950'}`}>
            {formatPKR(pkg.amount)}
          </p>
        </div>

        <dl className="mt-5 space-y-2.5 text-sm">
          <div className="flex items-center justify-between gap-2">
            <dt className={isFeatured ? 'text-forest-100/75' : 'text-slate-500'}>Daily Profit Rate*</dt>
            <dd className={`font-bold tabular-nums ${isFeatured ? 'text-gold-300' : 'text-forest-800'}`}>
              {formatPercent(pkg.daily_profit_rate)} / day
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className={isFeatured ? 'text-forest-100/75' : 'text-slate-500'}>Est. Daily Earnings*</dt>
            <dd className={`font-bold tabular-nums ${isFeatured ? 'text-white' : 'text-forest-950'}`}>
              {formatPKR(projectedDaily, { decimals: projectedDaily % 1 === 0 ? 0 : 2 })}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className={isFeatured ? 'text-forest-100/75' : 'text-slate-500'}>Duration</dt>
            <dd className={`font-semibold tabular-nums ${isFeatured ? 'text-white' : 'text-slate-800'}`}>
              {pkg.duration_days} Days
            </dd>
          </div>
          <div className={`flex items-center justify-between gap-2 border-t pt-2.5 ${isFeatured ? 'border-white/15' : 'border-slate-200'}`}>
            <dt className={`font-medium ${isFeatured ? 'text-forest-100/90' : 'text-slate-700'}`}>
              Total Projected Return*
            </dt>
            <dd className={`text-base font-extrabold tabular-nums ${isFeatured ? 'text-gold-300' : 'text-forest-800'}`}>
              {formatPKR(totalReturn)}
            </dd>
          </div>
        </dl>

        {highlights.length > 0 && (
          <ul className="mt-5 space-y-2 border-t border-current/10 pt-5">
            {highlights.map((item) => (
              <li
                key={item}
                className={`flex items-start gap-2 text-xs font-medium ${isFeatured ? 'text-forest-100/85' : 'text-slate-600'}`}
              >
                <CheckCircle2
                  className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${isFeatured ? 'text-gold-400' : 'text-forest-600'}`}
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-7 pt-1">
          <button
            type="button"
            disabled={isInactive}
            onClick={() => onInvest?.(pkg)}
            className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${
              isFeatured
                ? 'bg-gradient-to-r from-gold-500 to-gold-400 text-forest-950 shadow-lg hover:from-gold-400 hover:to-gold-300'
                : 'bg-forest-900 text-white hover:bg-forest-800'
            }`}
          >
            {isInactive ? 'Currently Unavailable' : actionLabel}
            {!isInactive && <ArrowRight className="h-4 w-4" />}
          </button>
          <p className={`mt-2.5 text-center text-[10px] ${isFeatured ? 'text-forest-100/60' : 'text-slate-400'}`}>
            *Projected estimate only; actual returns depend on farm performance.
          </p>
        </div>
      </div>
    </div>
  )
}
