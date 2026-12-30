import { Edit3, Loader2, Plus, Save, X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { StatusBadge } from '../../components/StatusBadge'
import { apiRequest } from '../../lib/api'
import { formatPercent, formatPKR } from '../../lib/format'

const EMPTY_FORM = {
  name: '',
  slug: '',
  description: '',
  amount: 10000,
  daily_profit_rate: 0.5,
  duration_days: 90,
  status: 'active',
  is_featured: false,
  sort_order: 10,
  highlightsText: '',
}

export function AdminPackagesPage() {
  const [packages, setPackages] = useState([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState(null) // 'new' or uuid
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await apiRequest('/admin/packages')
      setPackages(res.packages || [])
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    apiRequest('/admin/packages')
      .then((res) => {
        if (active) setPackages(res.packages || [])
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

  const startEdit = (pkg) => {
    setEditingId(pkg.id)
    setForm({
      name: pkg.name,
      slug: pkg.slug,
      description: pkg.description || '',
      amount: pkg.amount,
      daily_profit_rate: pkg.daily_profit_rate,
      duration_days: pkg.duration_days,
      status: pkg.status,
      is_featured: Boolean(pkg.is_featured),
      sort_order: pkg.sort_order ?? 10,
      highlightsText: Array.isArray(pkg.highlights) ? pkg.highlights.join('\n') : '',
    })
  }

  const startCreate = () => {
    setEditingId('new')
    setForm(EMPTY_FORM)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    const payload = {
      name: form.name,
      slug: form.slug || undefined,
      description: form.description,
      amount: Number(form.amount),
      daily_profit_rate: Number(form.daily_profit_rate),
      duration_days: Number(form.duration_days),
      status: form.status,
      is_featured: Boolean(form.is_featured),
      sort_order: Number(form.sort_order),
      highlights: form.highlightsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    }

    try {
      if (editingId === 'new') {
        await apiRequest('/admin/packages', { method: 'POST', body: payload })
        toast.success('New investment package created.')
      } else {
        await apiRequest(`/admin/packages/${editingId}`, { method: 'PUT', body: payload })
        toast.success('Package configuration saved.')
      }
      setEditingId(null)
      await load()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-forest-950">Manage Investment Packages</h1>
          <p className="text-sm text-slate-500">
            Configure daily profit rates, durations, capital amounts, and availability. Changes apply to future requests.
          </p>
        </div>
        <button
          type="button"
          onClick={startCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-forest-900 px-5 py-2.5 text-sm font-bold text-gold-300 hover:bg-forest-800 cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Create Package
        </button>
      </div>

      {editingId && (
        <form
          onSubmit={handleSave}
          className="rounded-3xl border border-gold-300 bg-white p-6 shadow-md"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-forest-950">
              {editingId === 'new' ? 'Create New Package' : `Edit Package: ${form.name}`}
            </h2>
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Package Name *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-[#DCE5DF] px-3.5 py-2 text-sm outline-none focus:border-forest-600"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Investment Amount (PKR) *</label>
              <input
                type="number"
                required
                min={100}
                step="0.01"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                className="w-full rounded-xl border border-[#DCE5DF] px-3.5 py-2 text-sm outline-none focus:border-forest-600"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Daily Profit Rate (%) *</label>
              <input
                type="number"
                required
                min={0}
                max={25}
                step="0.01"
                value={form.daily_profit_rate}
                onChange={(e) => setForm({ ...form, daily_profit_rate: e.target.value })}
                className="w-full rounded-xl border border-[#DCE5DF] px-3.5 py-2 text-sm outline-none focus:border-forest-600"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Duration (Days) *</label>
              <input
                type="number"
                required
                min={1}
                max={3650}
                value={form.duration_days}
                onChange={(e) => setForm({ ...form, duration_days: e.target.value })}
                className="w-full rounded-xl border border-[#DCE5DF] px-3.5 py-2 text-sm outline-none focus:border-forest-600"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full rounded-xl border border-[#DCE5DF] bg-white px-3.5 py-2 text-sm outline-none"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Display Order</label>
              <input
                type="number"
                value={form.sort_order}
                onChange={(e) => setForm({ ...form, sort_order: e.target.value })}
                className="w-full rounded-xl border border-[#DCE5DF] px-3.5 py-2 text-sm outline-none"
              />
            </div>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Description</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full rounded-xl border border-[#DCE5DF] px-3.5 py-2 text-sm outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Highlights (one per line)</label>
              <textarea
                rows={3}
                value={form.highlightsText}
                onChange={(e) => setForm({ ...form, highlightsText: e.target.value })}
                className="w-full rounded-xl border border-[#DCE5DF] px-3.5 py-2 text-sm outline-none"
              />
            </div>
          </div>

          <label className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_featured}
              onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
              className="accent-[#0F3D2E]"
            />
            Highlight as &quot;Most Popular&quot; featured package
          </label>

          <div className="mt-5 flex gap-2.5">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-forest-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-forest-800 cursor-pointer"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Package
            </button>
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="rounded-xl border border-[#DCE5DF] px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="flex h-48 items-center justify-center">
          <Loader2 className="h-5 w-5 animate-spin text-forest-700" />
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {packages.map((pkg) => (
            <div key={pkg.id} className="rounded-3xl border border-[#DCE5DF] bg-white p-6 shadow-xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-lg font-extrabold text-forest-950">{pkg.name}</h3>
                  <p className="text-xs text-slate-500">Slug: {pkg.slug} · Order #{pkg.sort_order}</p>
                </div>
                <StatusBadge status={pkg.status} />
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-3 rounded-2xl bg-forest-50/70 p-4 text-xs">
                <div>
                  <dt className="text-slate-500">Capital</dt>
                  <dd className="font-extrabold text-forest-950 tabular-nums">{formatPKR(pkg.amount)}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Daily Rate*</dt>
                  <dd className="font-extrabold text-forest-700 tabular-nums">
                    {formatPercent(pkg.daily_profit_rate)} / day
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Est. Daily</dt>
                  <dd className="font-bold tabular-nums">{formatPKR(pkg.estimated_daily_profit, { decimals: 2 })}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Duration</dt>
                  <dd className="font-bold tabular-nums">{pkg.duration_days} Days</dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={() => startEdit(pkg)}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-forest-200 bg-white px-4 py-2 text-xs font-bold text-forest-900 hover:bg-forest-50 cursor-pointer"
              >
                <Edit3 className="h-3.5 w-3.5" /> Configure Rate &amp; Duration
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
