import { ArrowDownToLine, Loader2, ShieldCheck, Wallet } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { EmptyState } from '../../components/EmptyState'
import { StatCard } from '../../components/StatCard'
import { StatusBadge } from '../../components/StatusBadge'
import { useAuth } from '../../context/AuthContext'
import { usePlatform } from '../../context/PlatformContext'
import { apiRequest } from '../../lib/api'
import { formatDateTime, formatPKR, METHOD_LABELS } from '../../lib/format'

export function WithdrawalsPage() {
  const { profile } = useAuth()
  const { settings } = usePlatform()
  const minWithdrawal = Number(settings?.financial_rules?.min_withdrawal ?? 1000)
  const feePercent = Number(settings?.financial_rules?.withdrawal_fee_percent ?? 0)

  const [state, setState] = useState({ withdrawals: [], available_balance: 0, pending_withdrawal: 0, total_withdrawn: 0 })
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const [form, setForm] = useState({
    amount: '',
    method: profile?.default_payout_method || 'easypaisa',
    account_title: profile?.default_account_title || '',
    account_number: profile?.default_account_number || '',
    bank_name: profile?.default_bank_name || '',
    user_notes: '',
  })

  const loadWithdrawals = useCallback(async () => {
    setLoading(true)
    try {
      const res = await apiRequest('/user/withdrawals')
      setState(res)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    apiRequest('/user/withdrawals')
      .then((res) => {
        if (active) setState(res)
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

  const handleSubmit = async (e) => {
    e.preventDefault()
    const amountNum = Number(form.amount)
    if (!Number.isFinite(amountNum) || amountNum < minWithdrawal) {
      toast.error(`Minimum withdrawal amount is ${formatPKR(minWithdrawal)}.`)
      return
    }
    if (amountNum > Number(state.available_balance)) {
      toast.error('Requested amount exceeds your available balance.')
      return
    }

    setSubmitting(true)
    try {
      const res = await apiRequest('/user/withdrawals', {
        method: 'POST',
        body: { ...form, amount: amountNum },
      })
      toast.success(res.message)
      setForm((f) => ({ ...f, amount: '', user_notes: '' }))
      await loadWithdrawals()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-forest-950">Withdrawals</h1>
        <p className="text-sm text-slate-500">
          Withdraw available earnings to Easypaisa, JazzCash, or Bank Account. Minimum: {formatPKR(minWithdrawal)}
          {feePercent > 0 ? ` · Fee: ${feePercent}%` : ' · No platform fee'}.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Available Balance"
          value={formatPKR(state.available_balance, { decimals: 2 })}
          icon={Wallet}
          accent="dark"
        />
        <StatCard
          label="Pending / Processing"
          value={formatPKR(state.pending_withdrawal, { decimals: 2 })}
          icon={ArrowDownToLine}
          accent="amber"
        />
        <StatCard
          label="Total Withdrawn"
          value={formatPKR(state.total_withdrawn, { decimals: 2 })}
          icon={ShieldCheck}
          accent="emerald"
        />
      </div>

      {/* Request Form */}
      <form onSubmit={handleSubmit} className="rounded-3xl border border-[#DCE5DF] bg-white p-6 shadow-xs">
        <h2 className="text-lg font-bold text-forest-950">Request New Withdrawal</h2>
        <p className="mt-1 text-xs text-slate-500">
          Requested funds are atomically reserved on the server immediately and refunded automatically if rejected.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">Withdrawal Amount (PKR) *</label>
            <input
              type="number"
              required
              min={minWithdrawal}
              step="0.01"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              placeholder={`Min ${minWithdrawal}`}
              className="w-full rounded-xl border border-[#DCE5DF] px-4 py-2.5 text-sm outline-none focus:border-forest-600"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">Payout Method *</label>
            <select
              value={form.method}
              onChange={(e) => setForm({ ...form, method: e.target.value })}
              className="w-full rounded-xl border border-[#DCE5DF] bg-white px-4 py-2.5 text-sm outline-none focus:border-forest-600"
            >
              <option value="easypaisa">Easypaisa</option>
              <option value="jazzcash">JazzCash</option>
              <option value="bank">Bank Transfer</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">Account Title *</label>
            <input
              type="text"
              required
              minLength={2}
              value={form.account_title}
              onChange={(e) => setForm({ ...form, account_title: e.target.value })}
              placeholder="Account holder name"
              className="w-full rounded-xl border border-[#DCE5DF] px-4 py-2.5 text-sm outline-none focus:border-forest-600"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              {form.method === 'bank' ? 'Account Number / IBAN *' : 'Mobile Wallet Number *'}
            </label>
            <input
              type="text"
              required
              minLength={6}
              value={form.account_number}
              onChange={(e) => setForm({ ...form, account_number: e.target.value })}
              placeholder={form.method === 'bank' ? 'PK00XXXX...' : '03XXXXXXXXX'}
              className="w-full rounded-xl border border-[#DCE5DF] px-4 py-2.5 text-sm outline-none focus:border-forest-600"
            />
          </div>

          {form.method === 'bank' && (
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">Bank Name *</label>
              <input
                type="text"
                required
                value={form.bank_name}
                onChange={(e) => setForm({ ...form, bank_name: e.target.value })}
                placeholder="e.g. Meezan Bank / HBL"
                className="w-full rounded-xl border border-[#DCE5DF] px-4 py-2.5 text-sm outline-none focus:border-forest-600"
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">Notes (Optional)</label>
            <input
              type="text"
              value={form.user_notes}
              onChange={(e) => setForm({ ...form, user_notes: e.target.value })}
              placeholder="Optional note"
              className="w-full rounded-xl border border-[#DCE5DF] px-4 py-2.5 text-sm outline-none focus:border-forest-600"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-forest-900 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-forest-800 disabled:opacity-60 cursor-pointer"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          Submit Withdrawal Request
        </button>
      </form>

      {/* History Table */}
      <div className="overflow-hidden rounded-3xl border border-[#DCE5DF] bg-white shadow-xs">
        <div className="border-b border-[#DCE5DF] px-6 py-4">
          <h2 className="text-base font-bold text-forest-950">Withdrawal History</h2>
        </div>

        {loading ? (
          <div className="flex h-40 items-center justify-center">
            <Loader2 className="h-5 w-5 animate-spin text-forest-700" />
          </div>
        ) : state.withdrawals.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={ArrowDownToLine}
              title="No withdrawal requests yet"
              description="Once you have available earnings meeting the minimum withdrawal threshold, your requests and statuses will appear here."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-forest-50/40 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-3">Reference</th>
                  <th className="px-6 py-3">Method &amp; Account</th>
                  <th className="px-6 py-3 text-right">Amount</th>
                  <th className="px-6 py-3 text-right">Net Payout</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Admin Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {state.withdrawals.map((w) => (
                  <tr key={w.id} className="hover:bg-forest-50/30">
                    <td className="px-6 py-3.5 text-xs font-bold text-forest-900">
                      {w.reference_code}
                      <div className="text-[11px] font-normal text-slate-400">{formatDateTime(w.created_at)}</div>
                    </td>
                    <td className="px-6 py-3.5 text-xs">
                      <div className="font-bold text-forest-950">
                        {METHOD_LABELS[w.method] || w.method}
                        {w.bank_name ? ` — ${w.bank_name}` : ''}
                      </div>
                      <div className="text-slate-500">
                        {w.account_title} · {w.account_number}
                      </div>
                    </td>
                    <td className="px-6 py-3.5 text-right text-xs font-bold tabular-nums">
                      {formatPKR(w.amount, { decimals: 2 })}
                    </td>
                    <td className="px-6 py-3.5 text-right text-xs font-extrabold text-forest-900 tabular-nums">
                      {formatPKR(w.net_amount, { decimals: 2 })}
                    </td>
                    <td className="px-6 py-3.5">
                      <StatusBadge status={w.status} />
                    </td>
                    <td className="px-6 py-3.5 text-xs text-slate-500">{w.admin_notes || '—'}</td>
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
