import { ArrowDownToLine, Loader2 } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { EmptyState } from '../../components/EmptyState'
import { StatusBadge } from '../../components/StatusBadge'
import { apiRequest } from '../../lib/api'
import { formatDateTime, formatPKR, METHOD_LABELS } from '../../lib/format'

const FILTERS = ['', 'pending', 'approved', 'processing', 'completed', 'rejected']

export function AdminWithdrawalsPage() {
  const [withdrawals, setWithdrawals] = useState([])
  const [filter, setFilter] = useState('pending')
  const [loading, setLoading] = useState(true)
  const [processingId, setProcessingId] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const qs = filter ? `?status=${filter}` : ''
      const res = await apiRequest(`/admin/withdrawals${qs}`)
      setWithdrawals(res.withdrawals || [])
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }, [filter])

  useEffect(() => {
    let active = true
    const qs = filter ? `?status=${filter}` : ''
    apiRequest(`/admin/withdrawals${qs}`)
      .then((res) => {
        if (active) setWithdrawals(res.withdrawals || [])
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

  const updateStatus = async (wdr, status) => {
    const label =
      status === 'rejected'
        ? `Reject ${wdr.reference_code} and refund ${formatPKR(wdr.amount)} back to investor? Enter reason:`
        : `Mark ${wdr.reference_code} as "${status}"? Optional note/transaction ref:`
    const note = window.prompt(label, '')
    if (note === null) return

    setProcessingId(wdr.id)
    try {
      const res = await apiRequest(`/admin/withdrawals/${wdr.id}/process`, {
        method: 'POST',
        body: { status, admin_notes: note },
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
          <h1 className="text-2xl font-extrabold tracking-tight text-forest-950">Withdrawal Requests</h1>
          <p className="text-sm text-slate-500">
            Process payouts atomically. Rejecting automatically refunds reserved funds with a ledger record.
          </p>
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
        ) : withdrawals.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={ArrowDownToLine}
              title={`No ${filter || ''} withdrawal requests`}
              description="Investor withdrawal requests will appear here for review and payout processing."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-forest-50/40 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5">Ref &amp; Date</th>
                  <th className="px-5 py-3.5">Investor</th>
                  <th className="px-5 py-3.5">Payout Destination</th>
                  <th className="px-5 py-3.5 text-right">Amount</th>
                  <th className="px-5 py-3.5 text-right">Net Payout</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {withdrawals.map((w) => {
                  const locked = w.status === 'completed' || w.status === 'rejected'
                  return (
                    <tr key={w.id} className="hover:bg-forest-50/30">
                      <td className="px-5 py-4 text-xs font-bold text-forest-900">
                        {w.reference_code}
                        <div className="text-[11px] font-normal text-slate-400">{formatDateTime(w.created_at)}</div>
                      </td>
                      <td className="px-5 py-4 text-xs">
                        <div className="font-bold text-forest-950">{w.profiles?.full_name || '—'}</div>
                        <div className="text-slate-500">{w.profiles?.email}</div>
                      </td>
                      <td className="px-5 py-4 text-xs">
                        <div className="font-bold text-forest-950">
                          {METHOD_LABELS[w.method] || w.method}
                          {w.bank_name ? ` — ${w.bank_name}` : ''}
                        </div>
                        <div className="font-mono text-[11px] text-slate-500">
                          {w.account_title} · {w.account_number}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-right text-xs font-bold tabular-nums">
                        {formatPKR(w.amount, { decimals: 2 })}
                      </td>
                      <td className="px-5 py-4 text-right text-xs font-extrabold text-forest-900 tabular-nums">
                        {formatPKR(w.net_amount, { decimals: 2 })}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={w.status} />
                        {w.admin_notes && (
                          <div className="mt-1 max-w-[140px] text-[10px] text-slate-500">{w.admin_notes}</div>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right">
                        {locked ? (
                          <span className="text-xs text-slate-400">Finalized</span>
                        ) : (
                          <div className="inline-flex flex-wrap justify-end gap-1.5">
                            {w.status === 'pending' && (
                              <button
                                type="button"
                                disabled={processingId === w.id}
                                onClick={() => updateStatus(w, 'approved')}
                                className="rounded-lg bg-sky-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-sky-700 cursor-pointer"
                              >
                                Approve
                              </button>
                            )}
                            {(w.status === 'pending' || w.status === 'approved') && (
                              <button
                                type="button"
                                disabled={processingId === w.id}
                                onClick={() => updateStatus(w, 'processing')}
                                className="rounded-lg bg-indigo-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-indigo-700 cursor-pointer"
                              >
                                Processing
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={processingId === w.id}
                              onClick={() => updateStatus(w, 'completed')}
                              className="rounded-lg bg-emerald-700 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-800 cursor-pointer"
                            >
                              Complete
                            </button>
                            <button
                              type="button"
                              disabled={processingId === w.id}
                              onClick={() => updateStatus(w, 'rejected')}
                              className="rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-rose-700 cursor-pointer"
                            >
                              Reject &amp; Refund
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
