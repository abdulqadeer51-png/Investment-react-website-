import { Loader2, MinusCircle, PlusCircle, Search, ShieldCheck, UserX, Users } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { EmptyState } from '../../components/EmptyState'
import { apiRequest } from '../../lib/api'
import { formatDate, formatPKR } from '../../lib/format'

export function AdminUsersPage() {
  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [adjustModal, setAdjustModal] = useState(null) // { user, mode }
  const [adjustForm, setAdjustForm] = useState({ amount: '', reason: '' })
  const [submitting, setSubmitting] = useState(false)

  const load = useCallback(async (q = '') => {
    setLoading(true)
    try {
      const qs = q ? `?q=${encodeURIComponent(q)}` : ''
      const res = await apiRequest(`/admin/users${qs}`)
      setUsers(res.users || [])
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    apiRequest('/admin/users')
      .then((res) => {
        if (active) setUsers(res.users || [])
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

  const handleSearch = (e) => {
    e.preventDefault()
    load(search.trim())
  }

  const handleToggleActive = async (user) => {
    const next = !user.is_active
    if (!window.confirm(`${next ? 'Activate' : 'Suspend'} account ${user.email}?`)) return
    try {
      await apiRequest(`/admin/users/${user.id}/status`, {
        method: 'PATCH',
        body: { is_active: next },
      })
      toast.success(`User account ${next ? 'activated' : 'suspended'}.`)
      load(search.trim())
    } catch (err) {
      toast.error(err.message)
    }
  }

  const handleAdjustSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const res = await apiRequest(`/admin/users/${adjustModal.user.id}/balance`, {
        method: 'POST',
        body: {
          mode: adjustModal.mode,
          amount: Number(adjustForm.amount),
          reason: adjustForm.reason,
        },
      })
      toast.success(res.message)
      setAdjustModal(null)
      setAdjustForm({ amount: '', reason: '' })
      load(search.trim())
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
          <h1 className="text-2xl font-extrabold tracking-tight text-forest-950">Manage Users &amp; Balances</h1>
          <p className="text-sm text-slate-500">
            All balance adjustments require a mandatory audit reason and are permanently recorded in the transaction ledger.
          </p>
        </div>

        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, phone..."
              className="rounded-xl border border-[#DCE5DF] bg-white py-2 pr-3 pl-9 text-xs outline-none focus:border-forest-600"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-forest-900 px-4 py-2 text-xs font-bold text-white hover:bg-forest-800 cursor-pointer"
          >
            Search
          </button>
        </form>
      </div>

      {/* Balance Adjustment Modal */}
      {adjustModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleAdjustSubmit}
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl"
          >
            <h2 className="text-lg font-extrabold text-forest-950">
              {adjustModal.mode === 'credit' ? 'Credit' : 'Debit'} Balance — {adjustModal.user.full_name || adjustModal.user.email}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Current available balance:{' '}
              <strong className="text-forest-900">{formatPKR(adjustModal.user.available_balance, { decimals: 2 })}</strong>
            </p>

            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Amount (PKR) *</label>
                <input
                  type="number"
                  required
                  min="1"
                  step="0.01"
                  value={adjustForm.amount}
                  onChange={(e) => setAdjustForm({ ...adjustForm, amount: e.target.value })}
                  className="w-full rounded-xl border border-[#DCE5DF] px-3.5 py-2 text-sm outline-none focus:border-forest-600"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Mandatory Audit Reason *</label>
                <textarea
                  required
                  minLength={3}
                  rows={3}
                  value={adjustForm.reason}
                  onChange={(e) => setAdjustForm({ ...adjustForm, reason: e.target.value })}
                  placeholder="Describe why this adjustment is being performed..."
                  className="w-full rounded-xl border border-[#DCE5DF] px-3.5 py-2 text-sm outline-none focus:border-forest-600"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAdjustModal(null)}
                className="rounded-xl border border-[#DCE5DF] px-4 py-2 text-xs font-semibold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className={`rounded-xl px-5 py-2 text-xs font-bold text-white cursor-pointer ${
                  adjustModal.mode === 'credit' ? 'bg-emerald-700 hover:bg-emerald-800' : 'bg-rose-600 hover:bg-rose-700'
                }`}
              >
                {submitting ? 'Applying...' : `Confirm ${adjustModal.mode === 'credit' ? 'Credit' : 'Debit'}`}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="overflow-hidden rounded-3xl border border-[#DCE5DF] bg-white shadow-xs">
        {loading ? (
          <div className="flex h-48 items-center justify-center">
            <Loader2 className="h-5 w-5 animate-spin text-forest-700" />
          </div>
        ) : users.length === 0 ? (
          <div className="p-6">
            <EmptyState icon={Users} title="No registered users found" description="Registered investors will appear here." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-forest-50/40 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-5 py-3.5">Role / Status</th>
                  <th className="px-5 py-3.5 text-right">Invested</th>
                  <th className="px-5 py-3.5 text-right">Available Balance</th>
                  <th className="px-5 py-3.5 text-right">Total Earned</th>
                  <th className="px-5 py-3.5 text-right">Withdrawn</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-forest-50/30">
                    <td className="px-5 py-4 text-xs">
                      <div className="font-bold text-forest-950">{u.full_name || 'Unnamed User'}</div>
                      <div className="text-slate-500">{u.email}</div>
                      <div className="text-[10px] text-slate-400">
                        {u.phone || 'No phone'} · Joined {formatDate(u.created_at)}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          u.role === 'admin'
                            ? 'bg-gold-100 text-gold-600'
                            : 'bg-forest-50 text-forest-800'
                        }`}
                      >
                        {u.role === 'admin' && <ShieldCheck className="h-3 w-3" />}
                        {u.role}
                      </span>
                      <div className={`mt-1 text-[10px] font-bold ${u.is_active ? 'text-emerald-700' : 'text-rose-600'}`}>
                        {u.is_active ? 'Active' : 'Suspended'}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right text-xs font-bold tabular-nums">
                      {formatPKR(u.total_invested)}
                    </td>
                    <td className="px-5 py-4 text-right text-xs font-extrabold text-forest-950 tabular-nums">
                      {formatPKR(u.available_balance, { decimals: 2 })}
                    </td>
                    <td className="px-5 py-4 text-right text-xs font-semibold text-emerald-700 tabular-nums">
                      {formatPKR(u.total_earned, { decimals: 2 })}
                    </td>
                    <td className="px-5 py-4 text-right text-xs tabular-nums">
                      {formatPKR(u.total_withdrawn, { decimals: 2 })}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setAdjustModal({ user: u, mode: 'credit' })}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100 cursor-pointer"
                        >
                          <PlusCircle className="h-3.5 w-3.5" /> Credit
                        </button>
                        <button
                          type="button"
                          onClick={() => setAdjustModal({ user: u, mode: 'debit' })}
                          className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1.5 text-[11px] font-bold text-amber-800 hover:bg-amber-100 cursor-pointer"
                        >
                          <MinusCircle className="h-3.5 w-3.5" /> Debit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleActive(u)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                          title={u.is_active ? 'Suspend user' : 'Activate user'}
                        >
                          <UserX className="h-3.5 w-3.5" />
                        </button>
                      </div>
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
