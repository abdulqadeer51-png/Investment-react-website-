import {
  ArrowDownToLine,
  BarChart3,
  Clock,
  Coins,
  Loader2,
  Play,
  Sprout,
  TrendingUp,
  Users,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { EmptyState } from '../../components/EmptyState'
import { StatCard } from '../../components/StatCard'
import { apiRequest } from '../../lib/api'
import { formatPKR, formatPKRCompact } from '../../lib/format'

const PIE_COLORS = ['#0F3D2E', '#1B6E4F', '#C89B3C', '#2DA376', '#8AB09E']

export function AdminOverviewPage() {
  const [stats, setStats] = useState(null)
  const [analytics, setAnalytics] = useState({ daily: [], monthly: [], by_package: [] })
  const [periodMode, setPeriodMode] = useState('monthly')
  const [profitDate, setProfitDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [runningProfit, setRunningProfit] = useState(false)
  const [lastReport, setLastReport] = useState(null)
  const [loading, setLoading] = useState(true)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [ov, an] = await Promise.all([
        apiRequest('/admin/overview'),
        apiRequest('/admin/analytics'),
      ])
      setStats(ov.stats)
      setAnalytics(an)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    Promise.all([apiRequest('/admin/overview'), apiRequest('/admin/analytics')])
      .then(([ov, an]) => {
        if (!active) return
        setStats(ov.stats)
        setAnalytics(an)
      })
      .catch((err) => {
        if (active) toast.error(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const handleRunDailyProfits = async () => {
    setRunningProfit(true)
    try {
      const res = await apiRequest('/admin/profits/run', {
        method: 'POST',
        body: { profit_date: profitDate },
      })
      setLastReport(res.report)
      toast.success(
        `Profit run finished: ${res.report?.credited_count || 0} credited, ${res.report?.skipped_duplicates || 0} duplicates safely skipped.`,
      )
      await loadData()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setRunningProfit(false)
    }
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-forest-700" />
      </div>
    )
  }

  const chartSeries = periodMode === 'daily' ? analytics.daily : analytics.monthly

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-forest-950">Admin Analytics &amp; Overview</h1>
          <p className="text-sm text-slate-500">Live platform metrics aggregated directly from PostgreSQL.</p>
        </div>

        {/* Safe Idempotent Profit Runner */}
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-gold-300 bg-gold-50 p-2.5">
          <input
            type="date"
            value={profitDate}
            onChange={(e) => setProfitDate(e.target.value)}
            className="rounded-lg border border-gold-200 bg-white px-3 py-1.5 text-xs font-semibold text-forest-950 outline-none"
          />
          <button
            type="button"
            disabled={runningProfit}
            onClick={handleRunDailyProfits}
            className="inline-flex items-center gap-1.5 rounded-xl bg-forest-900 px-4 py-2 text-xs font-bold text-gold-300 transition hover:bg-forest-800 disabled:opacity-60 cursor-pointer"
          >
            {runningProfit ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
            Run Daily Profit Distribution
          </button>
        </div>
      </div>

      {lastReport && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 text-xs text-emerald-900">
          <strong>Distribution Report ({lastReport.profit_date}):</strong>{' '}
          {lastReport.credited_count} investments credited · {lastReport.skipped_duplicates} duplicate credits blocked ·{' '}
          {lastReport.investments_completed} completed · Total paid:{' '}
          <strong>{formatPKR(lastReport.total_distributed, { decimals: 2 })}</strong>
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Total Registered Users"
          value={stats?.total_users ?? 0}
          subtitle="Verified investor & admin profiles"
          icon={Users}
          accent="emerald"
        />
        <StatCard
          label="Total Investments"
          value={stats?.total_investments ?? 0}
          subtitle={`${stats?.active_investments ?? 0} currently active`}
          icon={Sprout}
          accent="dark"
        />
        <StatCard
          label="Total Farm Capital"
          value={formatPKR(stats?.total_farm_capital ?? 0)}
          subtitle="Approved & completed packages"
          icon={Coins}
          accent="gold"
        />
        <StatCard
          label="Total Profit Distributed"
          value={formatPKR(stats?.total_profit_distributed ?? 0, { decimals: 2 })}
          subtitle="Unique daily ledger entries"
          icon={TrendingUp}
          accent="emerald"
        />
        <Link to="/admin/investments" className="block">
          <StatCard
            label="Pending Investment Requests"
            value={stats?.pending_investments_count ?? 0}
            subtitle={`Value: ${formatPKR(stats?.pending_investments_amount ?? 0)} — Review`}
            icon={Clock}
            accent="amber"
          />
        </Link>
        <Link to="/admin/withdrawals" className="block">
          <StatCard
            label="Pending Withdrawal Requests"
            value={stats?.pending_withdrawals_count ?? 0}
            subtitle={`Value: ${formatPKR(stats?.pending_withdrawals_amount ?? 0)} — Review`}
            icon={ArrowDownToLine}
            accent="rose"
          />
        </Link>
      </div>

      {/* Analytics Charts */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="rounded-3xl border border-[#DCE5DF] bg-white p-6 shadow-xs xl:col-span-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-forest-950">Capital, Profit &amp; Withdrawal Analytics</h2>
              <p className="text-xs text-slate-500">Zero fabricated points — strictly real database totals</p>
            </div>
            <div className="inline-flex rounded-xl border border-[#DCE5DF] bg-forest-50 p-1">
              {['daily', 'monthly'].map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setPeriodMode(mode)}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-bold capitalize transition cursor-pointer ${
                    periodMode === mode ? 'bg-forest-900 text-gold-300' : 'text-slate-600 hover:text-forest-900'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          {chartSeries.length === 0 ? (
            <EmptyState
              icon={BarChart3}
              title="No financial activity yet"
              description="Once investments are approved, profits distributed, or withdrawals completed, real analytics will chart here."
            />
          ) : (
            <div className="h-76 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartSeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5ECE8" />
                  <XAxis dataKey="period" tick={{ fontSize: 11, fill: '#5B6F65' }} />
                  <YAxis tickFormatter={(v) => formatPKRCompact(v).replace('Rs. ', '')} tick={{ fontSize: 11, fill: '#5B6F65' }} />
                  <Tooltip
                    formatter={(val) => formatPKR(val, { decimals: 2 })}
                    contentStyle={{ borderRadius: 12, borderColor: '#DCE5DF', fontSize: 12 }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="investments" name="Capital Approved" fill="#0F3D2E" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="profits" name="Profits Distributed" fill="#C89B3C" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="withdrawals" name="Withdrawals Completed" fill="#2DA376" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-[#DCE5DF] bg-white p-6 shadow-xs xl:col-span-4">
          <h2 className="text-base font-bold text-forest-950">Capital by Package</h2>
          <p className="mb-4 text-xs text-slate-500">Approved allocation breakdown</p>

          {analytics.by_package.length === 0 ? (
            <EmptyState icon={Sprout} title="No capital allocated yet" description="Breakdown appears after first approval." />
          ) : (
            <div className="h-68 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics.by_package}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="48%"
                    innerRadius={52}
                    outerRadius={86}
                    paddingAngle={3}
                  >
                    {analytics.by_package.map((entry, idx) => (
                      <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val) => formatPKR(val)} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
