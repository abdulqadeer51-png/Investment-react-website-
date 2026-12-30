import { Loader2, TrendingUp } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { EmptyState } from '../../components/EmptyState'
import { apiRequest } from '../../lib/api'
import { formatDate, formatPercent, formatPKR, roundMoney } from '../../lib/format'

export function DailyProfitsPage() {
  const [profits, setProfits] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiRequest('/user/profits')
      .then((res) => setProfits(res.profits || []))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false))
  }, [])

  const chartData = useMemo(() => {
    const map = new Map()
    for (const p of profits) {
      map.set(p.profit_date, roundMoney((map.get(p.profit_date) || 0) + Number(p.amount)))
    }
    return Array.from(map.entries())
      .map(([date, amount]) => ({ date, amount }))
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-30)
  }, [profits])

  const totalEarned = useMemo(
    () => roundMoney(profits.reduce((sum, p) => sum + Number(p.amount), 0)),
    [profits],
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-forest-950">Daily Profit History</h1>
          <p className="text-sm text-slate-500">
            Every profit credit is strictly unique per investment per calendar day (zero duplicates).
          </p>
        </div>
        <div className="rounded-2xl border border-gold-200 bg-gold-50 px-5 py-2.5 text-right">
          <p className="text-[10px] font-bold uppercase tracking-wider text-gold-600">Cumulative Shown</p>
          <p className="text-lg font-extrabold text-forest-950 tabular-nums">
            {formatPKR(totalEarned, { decimals: 2 })}
          </p>
        </div>
      </div>

      {/* Bar Chart */}
      <div className="rounded-3xl border border-[#DCE5DF] bg-white p-6 shadow-xs">
        <h2 className="mb-4 text-base font-bold text-forest-950">Profit Credits by Date</h2>
        {loading ? (
          <div className="flex h-60 items-center justify-center">
            <Loader2 className="h-5 w-5 animate-spin text-forest-700" />
          </div>
        ) : chartData.length === 0 ? (
          <EmptyState
            icon={TrendingUp}
            title="No profit credits recorded yet"
            description="Your verified daily farm profit distributions will populate this chart and table automatically."
          />
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5ECE8" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#5B6F65' }} />
                <YAxis tick={{ fontSize: 11, fill: '#5B6F65' }} />
                <Tooltip
                  formatter={(v) => [formatPKR(v, { decimals: 2 }), 'Profit Credited']}
                  contentStyle={{ borderRadius: 12, borderColor: '#DCE5DF', fontSize: 12 }}
                />
                <Bar dataKey="amount" fill="#1B6E4F" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Ledger Table */}
      <div className="overflow-hidden rounded-3xl border border-[#DCE5DF] bg-white shadow-xs">
        <div className="border-b border-[#DCE5DF] px-6 py-4">
          <h2 className="text-base font-bold text-forest-950">Profit Credit Ledger</h2>
        </div>
        {!loading && profits.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[660px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-forest-50/40 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-3">Profit Date</th>
                  <th className="px-6 py-3">Investment</th>
                  <th className="px-6 py-3">Package</th>
                  <th className="px-6 py-3">Rate Applied</th>
                  <th className="px-6 py-3">Note</th>
                  <th className="px-6 py-3 text-right">Amount Credited</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {profits.map((p) => (
                  <tr key={p.id} className="hover:bg-forest-50/30">
                    <td className="px-6 py-3.5 text-xs font-bold text-forest-900">{formatDate(p.profit_date)}</td>
                    <td className="px-6 py-3.5 text-xs text-slate-600">{p.investments?.reference_code || '—'}</td>
                    <td className="px-6 py-3.5 text-xs font-semibold text-forest-950">
                      {p.investments?.package_name || '—'}
                    </td>
                    <td className="px-6 py-3.5 text-xs tabular-nums">{formatPercent(p.rate_applied)}</td>
                    <td className="px-6 py-3.5 text-xs text-slate-500">{p.note}</td>
                    <td className="px-6 py-3.5 text-right text-xs font-extrabold text-emerald-700 tabular-nums">
                      +{formatPKR(p.amount, { decimals: 2 })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!loading && profits.length === 0 && (
          <div className="p-6 text-center text-xs text-slate-500">No profit credit rows found.</div>
        )}
      </div>
    </div>
  )
}
