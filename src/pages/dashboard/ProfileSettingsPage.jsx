import { KeyRound, Loader2, Save, UserCog } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { useAuth } from '../../context/AuthContext'
import { apiRequest } from '../../lib/api'

export function ProfileSettingsPage() {
  const { profile, refreshProfile, updatePassword } = useAuth()
  const [form, setForm] = useState(() => ({
    full_name: profile?.full_name || '',
    phone: profile?.phone || '',
    city: profile?.city || '',
    default_payout_method: profile?.default_payout_method || 'easypaisa',
    default_account_title: profile?.default_account_title || '',
    default_account_number: profile?.default_account_number || '',
    default_bank_name: profile?.default_bank_name || '',
  }))
  const [saving, setSaving] = useState(false)
  const [newPassword, setNewPassword] = useState('')
  const [updatingPass, setUpdatingPass] = useState(false)

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await apiRequest('/user/profile', { method: 'PUT', body: form })
      toast.success(res.message || 'Profile updated.')
      await refreshProfile()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    if (newPassword.length < 8) {
      toast.error('Password must be at least 8 characters long.')
      return
    }
    setUpdatingPass(true)
    try {
      await updatePassword(newPassword)
      toast.success('Password updated successfully.')
      setNewPassword('')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setUpdatingPass(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-forest-950">Profile Settings</h1>
        <p className="text-sm text-slate-500">Manage your personal details, default payout accounts, and password.</p>
      </div>

      <form onSubmit={handleSaveProfile} className="rounded-3xl border border-[#DCE5DF] bg-white p-6 shadow-xs sm:p-8">
        <div className="mb-5 flex items-center gap-2.5 text-forest-950">
          <UserCog className="h-5 w-5 text-forest-700" />
          <h2 className="text-base font-bold">Personal &amp; Payout Information</h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">Email (Read-only)</label>
            <input
              type="email"
              disabled
              value={profile?.email || ''}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-500"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">Full Name *</label>
            <input
              type="text"
              required
              minLength={2}
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className="w-full rounded-xl border border-[#DCE5DF] px-4 py-2.5 text-sm outline-none focus:border-forest-600"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">Phone Number</label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full rounded-xl border border-[#DCE5DF] px-4 py-2.5 text-sm outline-none focus:border-forest-600"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">City</label>
            <input
              type="text"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              placeholder="e.g. Lahore / Sahiwal"
              className="w-full rounded-xl border border-[#DCE5DF] px-4 py-2.5 text-sm outline-none focus:border-forest-600"
            />
          </div>
        </div>

        <div className="my-6 border-t border-slate-100" />
        <h3 className="mb-4 text-sm font-bold text-forest-950">Default Payout Details</h3>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">Preferred Method</label>
            <select
              value={form.default_payout_method || 'easypaisa'}
              onChange={(e) => setForm({ ...form, default_payout_method: e.target.value })}
              className="w-full rounded-xl border border-[#DCE5DF] bg-white px-4 py-2.5 text-sm outline-none focus:border-forest-600"
            >
              <option value="easypaisa">Easypaisa</option>
              <option value="jazzcash">JazzCash</option>
              <option value="bank">Bank Transfer</option>
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">Account Title</label>
            <input
              type="text"
              value={form.default_account_title}
              onChange={(e) => setForm({ ...form, default_account_title: e.target.value })}
              className="w-full rounded-xl border border-[#DCE5DF] px-4 py-2.5 text-sm outline-none focus:border-forest-600"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">Account Number / IBAN</label>
            <input
              type="text"
              value={form.default_account_number}
              onChange={(e) => setForm({ ...form, default_account_number: e.target.value })}
              className="w-full rounded-xl border border-[#DCE5DF] px-4 py-2.5 text-sm outline-none focus:border-forest-600"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">Bank Name (if Bank Transfer)</label>
            <input
              type="text"
              value={form.default_bank_name}
              onChange={(e) => setForm({ ...form, default_bank_name: e.target.value })}
              className="w-full rounded-xl border border-[#DCE5DF] px-4 py-2.5 text-sm outline-none focus:border-forest-600"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-forest-900 px-6 py-2.5 text-sm font-bold text-white hover:bg-forest-800 disabled:opacity-60 cursor-pointer"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save Profile Changes
        </button>
      </form>

      {/* Password Update */}
      <form onSubmit={handlePasswordChange} className="rounded-3xl border border-[#DCE5DF] bg-white p-6 shadow-xs sm:p-8">
        <div className="mb-4 flex items-center gap-2.5 text-forest-950">
          <KeyRound className="h-5 w-5 text-gold-600" />
          <h2 className="text-base font-bold">Security &amp; Password</h2>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1 max-w-sm">
            <label className="mb-1.5 block text-xs font-bold text-slate-700">New Password (min 8 chars)</label>
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter new strong password"
              className="w-full rounded-xl border border-[#DCE5DF] px-4 py-2.5 text-sm outline-none focus:border-forest-600"
            />
          </div>
          <button
            type="submit"
            disabled={updatingPass}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gold-500 px-5 py-2.5 text-sm font-extrabold text-forest-950 hover:bg-gold-400 disabled:opacity-60 cursor-pointer"
          >
            {updatingPass && <Loader2 className="h-4 w-4 animate-spin" />}
            Update Password
          </button>
        </div>
      </form>
    </div>
  )
}
