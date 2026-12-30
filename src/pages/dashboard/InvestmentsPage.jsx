import { Info, Loader2, Plus, Sprout } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { EmptyState } from '../../components/EmptyState'
import { StatusBadge } from '../../components/StatusBadge'
import { usePlatform } from '../../context/PlatformContext'
import { apiRequest } from '../../lib/api'
import { formatDate, formatPercent, formatPKR, METHOD_LABELS } from '../../lib/format'

export function InvestmentsPage() {
  const { packages, settings } = usePlatform()
  const [params] = useSearchParams()
  const preselectedPkg = params.get('package') || ''

  const [investments, setInvestments] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [showForm, setShowForm] = useState(Boolean(preselectedPkg))

  const [form, setForm] = useState({
    package_id: preselectedPkg || '',
    payment_method: 'bank',
    payment_reference: '',
    investor_notes: '',
    risk_acknowledged: false,
  })

  const loadInvestments = useCallback(async () => {
    setLoading(true)
    try {
      const res = await apiRequest('/user/investments')
      setInvestments(res.investments || [])
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    apiRequest('/user/investments')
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
  }, [])

  const selectedPkg = packages.find((p) => p.id === form.package_id) || packages.find((p) => p.id === preselectedPkg) || packages[0]
  const payInfo = settings?.payment_instructions || {}

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!selectedPkg || String(selectedPkg.id).startsWith('preview-')) {
      toast.error('Please connect Supabase and run seed.sql to submit live investment requests.')
      return
    }
    setSubmitting(true)
    try {
      const res = await apiRequest('/user/investments', {
        method: 'POST',
        body: { ...form, package_id: selectedPkg.id },
      })
      toast.success(res.message)
      setForm((f) => ({ ...f, payment_reference: '', investor_notes: '', risk_acknowledged: false }))
      setShowForm(false)
      await loadInvestments()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-forest-950">My Investments</h1>
          <p className="text-sm text-slate-500">Submit new farm package requests and track approval &amp; cycle history.</p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-forest-900 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-forest-800 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          {showForm ? 'Hide Request Form' : 'New Investment Request'}
        </button>
      </div>

      {/* Submission Form */}
      {showForm && (
        <div className="grid gap-6 rounded-3xl border border-[#DCE5DF] bg-white p-6 shadow-sm lg:grid-cols-12">
          <form onSubmit={handleSubmit} className="space-y-4 lg:col-span-7">
            <h2 className="text-lg font-bold text-forest-950">Submit Investment Request</h2>
            <p className="text-xs text-slate-500">
              All rates and amounts are enforced server-side from the active package configuration.
            </p>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">Select Package *</label>
              <select
                value={selectedPkg?.id || ''}
                onChange={(e) => setForm({ ...form, package_id: e.target.value })}
                className="w-full rounded-xl border border-[#DCE5DF] bg-white px-4 py-2.5 text-sm font-semibold outline-none focus:border-forest-600"
              >
                {packages.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {formatPKR(p.amount)} ({formatPercent(p.daily_profit_rate)}/day* · {p.duration_days} days)
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">Payment Method *</label>
                <select
                  value={form.payment_method}
                  onChange={(e) => setForm({ ...form, payment_method: e.target.value })}
                  className="w-full rounded-xl border border-[#DCE5DF] bg-white px-4 py-2.5 text-sm outline-none focus:border-forest-600"
                >
                  <option value="bank">Bank Transfer</option>
                  <option value="easypaisa">Easypaisa</option>
                  <option value="jazzcash">JazzCash</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">Transaction Reference ID *</label>
                <input
                  type="text"
                  required
                  minLength={4}
                  value={form.payment_reference}
                  onChange={(e) => setForm({ ...form, payment_reference: e.target.value })}
                  placeholder="TID / Bank Ref Number"
                  className="w-full rounded-xl border border-[#DCE5DF] px-4 py-2.5 text-sm outline-none focus:border-forest-600"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">Notes (Optional)</label>
              <textarea
                rows={2}
                value={form.investor_notes}
                onChange={(e) => setForm({ ...form, investor_notes: e.target.value })}
                placeholder="Any sender account details to help admin verify faster..."
                className="w-full rounded-xl border border-[#DCE5DF] px-4 py-2.5 text-sm outline-none focus:border-forest-600"
              />
            </div>

            <label className="flex items-start gap-2.5 rounded-xl border border-gold-200 bg-gold-50 p-3 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.risk_acknowledged}
                onChange={(e) => setForm({ ...form, risk_acknowledged: e.target.checked })}
                className="mt-0.5 accent-[#0F3D2E]"
              />
              <span>
                I acknowledge that projected returns are illustrative estimates depending on actual farm performance,
                are <strong>not guaranteed</strong>, and I accept the{' '}
                <Link to="/risk-disclosure" className="font-bold text-forest-800 underline">
                  Risk Disclosure &amp; Terms
                </Link>
                .
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting || !form.risk_acknowledged}
              className="inline-flex items-center gap-2 rounded-xl bg-forest-900 px-6 py-3 text-sm font-bold text-white transition hover:bg-forest-800 disabled:opacity-50 cursor-pointer"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Submit Investment for Approval
            </button>
          </form>

          {/* Payment Instructions & Summary */}
          <div className="space-y-4 lg:col-span-5">
            {selectedPkg && (
              <div className="rounded-2xl bg-forest-950 p-5 text-white">
                <p className="text-[11px] font-bold uppercase tracking-wider text-gold-400">Selected Package</p>
                <p className="mt-1 text-lg font-extrabold">{selectedPkg.name}</p>
                <dl className="mt-3 space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-forest-100/70">Amount Due</span>
                    <span className="font-bold tabular-nums">{formatPKR(selectedPkg.amount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-forest-100/70">Daily Rate*</span>
                    <span className="font-bold text-gold-300 tabular-nums">
                      {formatPercent(selectedPkg.daily_profit_rate)} / day
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-forest-100/70">Duration</span>
                    <span className="font-semibold tabular-nums">{selectedPkg.duration_days} Days</span>
                  </div>
                  <div className="flex justify-between border-t border-white/10 pt-2">
                    <span className="text-forest-100/85">Total Projected Return*</span>
                    <span className="font-extrabold text-gold-300 tabular-nums">
                      {formatPKR(selectedPkg.total_projected_return)}
                    </span>
                  </div>
                </dl>
              </div>
            )}

            <div className="rounded-2xl border border-forest-100 bg-forest-50 p-4 text-xs text-forest-950">
              <div className="flex items-center gap-2 font-bold text-forest-900">
                <Info className="h-4 w-4 text-forest-700" />
                Verified Farm Payment Accounts
              </div>
              <div className="mt-3 space-y-2 text-[11px] leading-relaxed">
                <p>
                  <strong>Bank:</strong> {payInfo.bank_name} · {payInfo.bank_account_title} (
                  {payInfo.bank_account_number})
                </p>
                <p>
                  <strong>Easypaisa:</strong> {payInfo.easypaisa_title} — {payInfo.easypaisa_number}
                </p>
                <p>
                  <strong>JazzCash:</strong> {payInfo.jazzcash_title} — {payInfo.jazzcash_number}
                </p>
                <p className="pt-1 text-slate-600">{payInfo.note}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* History Table */}
      <div className="overflow-hidden rounded-3xl border border-[#DCE5DF] bg-white shadow-xs">
        <div className="border-b border-[#DCE5DF] px-6 py-4">
          <h2 className="text-base font-bold text-forest-950">Investment History</h2>
        </div>

        {loading ? (
          <div className="flex h-40 items-center justify-center">
            <Loader2 className="h-5 w-5 animate-spin text-forest-700" />
          </div>
        ) : investments.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Sprout}
              title="No investments submitted yet"
              description="Click 'New Investment Request' above to select one of the four Many Cow Farm packages."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-forest-50/40 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-3.5">Reference</th>
                  <th className="px-6 py-3.5">Package</th>
                  <th className="px-6 py-3.5">Amount</th>
                  <th className="px-6 py-3.5">Daily Profit*</th>
                  <th className="px-6 py-3.5">Progress</th>
                  <th className="px-6 py-3.5">Earned</th>
                  <th className="px-6 py-3.5">Payment</th>
                  <th className="px-6 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {investments.map((inv) => (
                  <tr key={inv.id} className="hover:bg-forest-50/30">
                    <td className="px-6 py-4 text-xs font-bold text-forest-900">
                      {inv.reference_code}
                      <div className="text-[11px] font-normal text-slate-400">{formatDate(inv.created_at)}</div>
                    </td>
                    <td className="px-6 py-4 font-semibold text-forest-950">{inv.package_name}</td>
                    <td className="px-6 py-4 font-bold tabular-nums">{formatPKR(inv.amount)}</td>
                    <td className="px-6 py-4 text-xs tabular-nums">
                      <div className="font-bold text-emerald-700">
                        {formatPKR(inv.daily_profit_amount, { decimals: 2 })}
                      </div>
                      <div className="text-slate-400">{formatPercent(inv.daily_profit_rate)}/day</div>
                    </td>
                    <td className="px-6 py-4 text-xs tabular-nums">
                      <div>
                        {inv.days_credited} / {inv.duration_days} days
                      </div>
                      <div className="mt-1 h-1.5 w-24 overflow-hidden rounded-full bg-forest-100">
                        <div
                          className="h-full bg-forest-700"
                          style={{ width: `${Math.min(100, Math.round((inv.days_credited / inv.duration_days) * 100))}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs font-bold text-forest-900 tabular-nums">
                      {formatPKR(inv.total_profit_earned, { decimals: 2 })}
                    </td>
                    <td className="px-6 py-4 text-xs">
                      <div className="font-semibold">{METHOD_LABELS[inv.payment_method] || inv.payment_method}</div>
                      <div className="text-[11px] text-slate-400">{inv.payment_reference}</div>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={inv.status} />
                      {inv.admin_notes && (
                        <div className="mt-1 max-w-[160px] text-[10px] text-slate-500">{inv.admin_notes}</div>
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
