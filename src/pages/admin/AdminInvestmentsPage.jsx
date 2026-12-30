import { CheckCircle2, Loader2, Sprout, XCircle } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { EmptyState } from '../../components/EmptyState'
import { StatusBadge } from '../../components/StatusBadge'
import { apiRequest } from '../../lib/api'
import { formatDateTime, formatPercent, formatPKR, METHOD_LABELS } from '../../lib/format'

const FILTERS = ['', 'pending', 'active', 'completed', 'rejected']

export function AdminInvestmentsPage() {
  const [investments, setInvestments] = useState([])
  const [filter, setFilter] = useState('pending')
  const [loading, setLoading] = useState(true)
  const [processingId, setProcessingId] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const qs = filter ? `?status=${filter}` : ''
      const res = await apiRequest(`/admin/investments${qs}`)
      setInvestments(res.investments || [])
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }, [filter])

  useEffect(() => {
    let active = true
    const qs = filter ? `?status=${filter}` : ''
    apiRequest(`/admin/investments${qs}`)
      .then((res) => {
        if (active) setInvestments(res.investments || [])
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
  }, [filter])

  const processInvestment = async (inv, action) => {
    const note = window.prompt(
      action === 'approve'
        ? `Approve ${inv.reference_code} (${formatPKR(inv.amount)})? Optional admin note:`
        : `Reject ${inv.reference_code}? Enter reason for the investor:`,
      '',
    )
    if (note === null) return

    setProcessingId(inv.id)
    try {
      const res = await apiRequest(`/admin/investments/${inv.id}/process`, {
        method: 'POST',
        body: { action, admin_notes: note },
      })
      toast.success(res.message)
      await load()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setProcessingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-forest-950">Investment Requests</h1>
          <p className="text-sm text-slate-500">Verify payment references and atomically approve or reject requests.</p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f || 'all'}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold capitalize transition cursor-pointer ${
                filter === f
                  ? 'bg-forest-900 text-gold-300'
                  : 'border border-[#DCE5DF] bg-white text-slate-600 hover:bg-forest-50'
              }`}
            >
              {f || 'All'}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-[#DCE5DF] bg-white shadow-xs">
        {loading ? (
          <div className="flex h-48 items-center justify-center">
            <Loader2 className="h-5 w-5 animate-spin text-forest-700" />
          </div>
        ) : investments.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Sprout}
              title={`No ${filter || ''} investment requests`}
              description="Submitted investor package requests will appear here for verification."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-forest-50/40 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5">Ref &amp; Date</th>
                  <th className="px-5 py-3.5">Investor</th>
                  <th className="px-5 py-3.5">Package</th>
                  <th className="px-5 py-3.5 text-right">Amount</th>
                  <th className="px-5 py-3.5">Rate / Duration</th>
                  <th className="px-5 py-3.5">Payment Proof</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {investments.map((inv) => (
                  <tr key={inv.id} className="hover:bg-forest-50/30">
                    <td className="px-5 py-4 text-xs font-bold text-forest-900">
                      {inv.reference_code}
                      <div className="text-[11px] font-normal text-slate-400">{formatDateTime(inv.created_at)}</div>
                    </td>
                    <td className="px-5 py-4 text-xs">
                      <div className="font-bold text-forest-950">{inv.profiles?.full_name || '—'}</div>
                      <div className="text-slate-500">{inv.profiles?.email}</div>
                    </td>
                    <td className="px-5 py-4 text-xs font-bold">{inv.package_name}</td>
                    <td className="px-5 py-4 text-right text-xs font-extrabold tabular-nums">
                      {formatPKR(inv.amount)}
                    </td>
                    <td className="px-5 py-4 text-xs tabular-nums">
                      {formatPercent(inv.daily_profit_rate)}/d · {inv.duration_days}d
                    </td>
                    <td className="px-5 py-4 text-xs">
                      <div className="font-semibold">{METHOD_LABELS[inv.payment_method] || inv.payment_method}</div>
                      <div className="font-mono text-[11px] text-slate-500">{inv.payment_reference}</div>
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={inv.status} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      {inv.status === 'pending' ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={processingId === inv.id}
                            onClick={() => processInvestment(inv, 'approve')}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-800 disabled:opacity-50 cursor-pointer"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                          </button>
                          <button
                            type="button"
                            disabled={processingId === inv.id}
                            onClick={() => processInvestment(inv, 'reject')}
                            className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
                          >
                            <XCircle className="h-3.5 w-3.5" /> Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">Processed</span>
                      )}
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
