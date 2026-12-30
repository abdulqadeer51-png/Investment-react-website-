import {
  ArrowDownToLine,
  ArrowUpRight,
  Clock,
  Coins,
  Loader2,
  Receipt,
  Sprout,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { EmptyState } from '../../components/EmptyState'
import { RiskBanner } from '../../components/RiskBanner'
import { StatCard } from '../../components/StatCard'
import { StatusBadge } from '../../components/StatusBadge'
import { apiRequest } from '../../lib/api'
import { formatDate, formatDateTime, formatPercent, formatPKR, TX_TYPE_LABELS } from '../../lib/format'

export function UserOverviewPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    apiRequest('/user/dashboard')
      .then((res) => {
        if (active) setData(res)
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-forest-700" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
        Unable to load dashboard: {error}
      </div>
    )
  }

  const summary = data?.summary || {}
  const activeInvestments = data?.active_investments || []
  const profitChart = data?.profit_chart || []
  const recentTx = data?.recent_transactions || []

  return (
    <div className="space-y-6">
      <RiskBanner compact />

      {/* 6 Required KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Total Investment"
          value={formatPKR(summary.total_invested)}
          subtitle={`${summary.active_count || 0} active · ${summary.pending_count || 0} pending review`}
          icon={Sprout}
          accent="emerald"
        />
        <StatCard
          label="Available Balance"
          value={formatPKR(summary.available_balance, { decimals: 2 })}
          subtitle="Ready for withdrawal request"
          icon={Wallet}
          accent="dark"
        />
        <StatCard
          label="Today's Profit"
          value={formatPKR(summary.todays_profit, { decimals: 2 })}
          subtitle="Credited once per calendar day"
          icon={TrendingUp}
          accent="gold"
        />
        <StatCard
          label="Total Earned Profit"
          value={formatPKR(summary.total_earned, { decimals: 2 })}
          subtitle="Cumulative verified ledger profits"
          icon={Coins}
          accent="emerald"
        />
        <StatCard
          label="Pending Withdrawal"
          value={formatPKR(summary.pending_withdrawal, { decimals: 2 })}
          subtitle="Safely reserved during processing"
          icon={Clock}
          accent="amber"
        />
        <StatCard
          label="Total Withdrawn"
          value={formatPKR(summary.total_withdrawn, { decimals: 2 })}
          subtitle="Completed payouts to your accounts"
          icon={ArrowDownToLine}
          accent="sky"
        />
      </div>

      {/* Chart + Active Investments */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="rounded-3xl border border-[#DCE5DF] bg-white p-6 shadow-xs xl:col-span-7">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-forest-950">Daily Profit History (Last 30 Days)</h2>
              <p className="text-xs text-slate-500">Live records pulled directly from PostgreSQL ledger</p>
            </div>
            <Link
              to="/dashboard/profits"
              className="inline-flex items-center gap-1 text-xs font-bold text-forest-800 hover:underline"
            >
              Full History <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {profitChart.length === 0 ? (
            <EmptyState
              icon={TrendingUp}
              title="No daily profits credited yet"
              description="Once an investment is approved and the daily farm distribution runs, verified profit credits will chart here automatically."
            />
          ) : (
            <div className="h-68 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={profitChart} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="profitGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1B6E4F" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#1B6E4F" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5ECE8" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#5B6F65' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#5B6F65' }} />
                  <Tooltip
                    formatter={(val) => [formatPKR(val, { decimals: 2 }), 'Daily Profit']}
                    contentStyle={{ borderRadius: 12, borderColor: '#DCE5DF', fontSize: 12 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="amount"
                    stroke="#0F3D2E"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#profitGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-[#DCE5DF] bg-white p-6 shadow-xs xl:col-span-5">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-forest-950">Active Investments</h2>
              <p className="text-xs text-slate-500">Package allocation &amp; cycle progress</p>
            </div>
            <Link
              to="/dashboard/investments"
              className="inline-flex items-center gap-1 text-xs font-bold text-forest-800 hover:underline"
            >
              Manage <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {activeInvestments.length === 0 ? (
            <EmptyState
              icon={Sprout}
              title="No active investments yet"
              description="Submit an investment request to begin participating in Many Cow Farm packages."
              action={
                <Link
                  to="/dashboard/investments"
                  className="inline-flex rounded-xl bg-forest-900 px-4 py-2 text-xs font-bold text-white hover:bg-forest-800"
                >
                  Submit Investment Request
                </Link>
              }
            />
          ) : (
            <div className="space-y-3.5">
              {activeInvestments.slice(0, 4).map((inv) => {
                const progress = Math.min(100, Math.round((inv.days_credited / inv.duration_days) * 100))
                return (
                  <div
                    key={inv.id}
                    className="rounded-2xl border border-[#DCE5DF] bg-forest-50/50 p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-forest-950">{inv.package_name}</p>
                        <p className="text-[11px] font-medium text-slate-500">
                          {inv.reference_code} · Started {formatDate(inv.start_date)}
                        </p>
                      </div>
                      <StatusBadge status={inv.status} />
                    </div>
                    <div className="mt-3 flex items-center justify-between text-xs">
                      <span className="font-bold text-forest-900 tabular-nums">{formatPKR(inv.amount)}</span>
                      <span className="font-semibold text-gold-600 tabular-nums">
                        {formatPercent(inv.daily_profit_rate)}/day · {formatPKR(inv.daily_profit_amount, { decimals: 2 })}
                      </span>
                    </div>
                    <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-forest-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-forest-800 to-gold-500"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
                      <span>Day {inv.days_credited} of {inv.duration_days}</span>
                      <span>Earned: {formatPKR(inv.total_profit_earned, { decimals: 2 })}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="overflow-hidden rounded-3xl border border-[#DCE5DF] bg-white shadow-xs">
        <div className="flex items-center justify-between border-b border-[#DCE5DF] px-6 py-4">
          <div>
            <h2 className="text-base font-bold text-forest-950">Recent Transactions</h2>
            <p className="text-xs text-slate-500">Immutable ledger entries for your account</p>
          </div>
        </div>

        {recentTx.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Receipt}
              title="No transactions recorded yet"
              description="Approved investments, daily profit credits, withdrawals, and refunds will appear here automatically."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-forest-50/40 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3">Type</th>
                  <th className="px-6 py-3">Description</th>
                  <th className="px-6 py-3 text-right">Amount</th>
                  <th className="px-6 py-3 text-right">Balance After</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentTx.map((tx) => (
                  <tr key={tx.id} className="hover:bg-forest-50/30">
                    <td className="px-6 py-3.5 text-xs text-slate-500">{formatDateTime(tx.created_at)}</td>
                    <td className="px-6 py-3.5 text-xs font-bold text-forest-900">
                      {TX_TYPE_LABELS[tx.type] || tx.type}
                    </td>
                    <td className="px-6 py-3.5 text-xs text-slate-700">{tx.description}</td>
                    <td
                      className={`px-6 py-3.5 text-right text-xs font-extrabold tabular-nums ${
                        tx.direction === 'credit'
                          ? 'text-emerald-700'
                          : tx.direction === 'debit'
                            ? 'text-rose-700'
                            : 'text-slate-700'
                      }`}
                    >
                      {tx.direction === 'credit' ? '+' : tx.direction === 'debit' ? '-' : ''}
                      {formatPKR(tx.amount, { decimals: 2 })}
                    </td>
                    <td className="px-6 py-3.5 text-right text-xs font-semibold text-slate-700 tabular-nums">
                      {formatPKR(tx.balance_after, { decimals: 2 })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
