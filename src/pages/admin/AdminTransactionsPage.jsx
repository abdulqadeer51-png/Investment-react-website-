import { Download, FileSpreadsheet, Loader2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { EmptyState } from '../../components/EmptyState'
import { apiRequest, downloadCsv } from '../../lib/api'
import { formatDateTime, formatPKR, TX_TYPE_LABELS } from '../../lib/format'

const TYPE_OPTIONS = [
  { value: '', label: 'All Ledger Events' },
  { value: 'investment_approved', label: 'Investment Approved' },
  { value: 'daily_profit', label: 'Daily Profit Credits' },
  { value: 'withdrawal_request', label: 'Withdrawal Requests' },
  { value: 'withdrawal_completed', label: 'Withdrawals Completed' },
  { value: 'withdrawal_refund', label: 'Withdrawal Refunds' },
  { value: 'admin_credit', label: 'Admin Credits' },
  { value: 'admin_debit', label: 'Admin Debits' },
]

export function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState([])
  const [typeFilter, setTypeFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState(false)

  useEffect(() => {
    let active = true
    const qs = typeFilter ? `?type=${typeFilter}` : ''
    apiRequest(`/admin/transactions${qs}`)
      .then((res) => {
        if (active) setTransactions(res.transactions || [])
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
  }, [typeFilter])

  const handleExport = async () => {
    setExporting(true)
    try {
      const qs = typeFilter ? `?type=${typeFilter}` : ''
      await downloadCsv(`/admin/transactions/export${qs}`, `many-cow-farm-ledger-${new Date().toISOString().slice(0, 10)}.csv`)
      toast.success('CSV report downloaded.')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-forest-950">Transaction Reports</h1>
          <p className="text-sm text-slate-500">Complete immutable financial ledger across all users and operations.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-xl border border-[#DCE5DF] bg-white px-3.5 py-2 text-xs font-semibold outline-none"
          >
            {TYPE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={exporting}
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-xl bg-forest-900 px-4 py-2 text-xs font-bold text-gold-300 hover:bg-forest-800 cursor-pointer"
          >
            {exporting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
            Export CSV
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-[#DCE5DF] bg-white shadow-xs">
        {loading ? (
          <div className="flex h-48 items-center justify-center">
            <Loader2 className="h-5 w-5 animate-spin text-forest-700" />
          </div>
        ) : transactions.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={FileSpreadsheet}
              title="No ledger transactions recorded"
              description="All financial events appear here permanently as real platform activity occurs."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-forest-50/40 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5">Date &amp; Time</th>
                  <th className="px-5 py-3.5">Investor</th>
                  <th className="px-5 py-3.5">Type</th>
                  <th className="px-5 py-3.5">Description</th>
                  <th className="px-5 py-3.5 text-right">Amount</th>
                  <th className="px-5 py-3.5 text-right">Balance After</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-forest-50/30">
                    <td className="px-5 py-3.5 text-xs text-slate-500">{formatDateTime(tx.created_at)}</td>
                    <td className="px-5 py-3.5 text-xs">
                      <div className="font-bold text-forest-950">{tx.profiles?.full_name || '—'}</div>
                      <div className="text-[11px] text-slate-400">{tx.profiles?.email}</div>
                    </td>
                    <td className="px-5 py-3.5 text-xs font-bold text-forest-900">
                      {TX_TYPE_LABELS[tx.type] || tx.type}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">{tx.description}</td>
                    <td
                      className={`px-5 py-3.5 text-right text-xs font-extrabold tabular-nums ${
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
                    <td className="px-5 py-3.5 text-right text-xs font-semibold text-slate-700 tabular-nums">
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
