import { Loader2, Save, Settings } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { usePlatform } from '../../context/PlatformContext'
import { apiRequest } from '../../lib/api'

const SECTION_LABELS = {
  platform_info: 'Platform Branding & Contact Info',
  financial_rules: 'Financial & Withdrawal Rules',
  payment_instructions: 'Investor Payment Accounts',
  risk_disclosure: 'Risk & Return Disclosure Text',
}

export function AdminSettingsPage() {
  const { refresh: refreshPublicPlatform } = usePlatform()
  const [settings, setSettings] = useState([])
  const [drafts, setDrafts] = useState({})
  const [loading, setLoading] = useState(true)
  const [savingKey, setSavingKey] = useState(null)

  useEffect(() => {
    apiRequest('/admin/settings')
      .then((res) => {
        const list = res.settings || []
        setSettings(list)
        const map = {}
        for (const item of list) {
          map[item.key] = { ...item.value }
        }
        setDrafts(map)
      })
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false))
  }, [])

  const updateField = (key, field, value) => {
    setDrafts((prev) => ({
      ...prev,
      [key]: {
        ...(prev[key] || {}),
        [field]: value,
      },
    }))
  }

  const handleSave = async (key) => {
    setSavingKey(key)
    try {
      await apiRequest(`/admin/settings/${key}`, {
        method: 'PUT',
        body: { value: drafts[key] },
      })
      toast.success(`${SECTION_LABELS[key] || key} saved.`)
      await refreshPublicPlatform()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSavingKey(null)
    }
  }

  if (loading) {
    return (
      <div className="flex h-48 items-center justify-center">
        <Loader2 className="h-5 w-5 animate-spin text-forest-700" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-forest-950">Website Settings</h1>
        <p className="text-sm text-slate-500">
          Configure branding, contact info, verified payment accounts, withdrawal limits, and risk disclosures.
        </p>
      </div>

      {settings.map((setting) => {
        const data = drafts[setting.key] || {}
        return (
          <div key={setting.key} className="rounded-3xl border border-[#DCE5DF] bg-white p-6 shadow-xs">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Settings className="h-5 w-5 text-forest-700" />
                <div>
                  <h2 className="text-base font-bold text-forest-950">
                    {SECTION_LABELS[setting.key] || setting.key}
                  </h2>
                  <p className="text-xs text-slate-500">{setting.description}</p>
                </div>
              </div>
              <button
                type="button"
                disabled={savingKey === setting.key}
                onClick={() => handleSave(setting.key)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-forest-900 px-4 py-2 text-xs font-bold text-gold-300 hover:bg-forest-800 disabled:opacity-60 cursor-pointer"
              >
                {savingKey === setting.key ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                Save
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {Object.entries(data).map(([field, val]) => {
                const isBool = typeof val === 'boolean'
                const isNum = typeof val === 'number'
                const isLong = typeof val === 'string' && val.length > 90
                const label = field.replace(/_/g, ' ')

                return (
                  <div key={field} className={isLong ? 'sm:col-span-2' : ''}>
                    <label className="mb-1 block text-xs font-bold capitalize text-slate-700">{label}</label>
                    {isBool ? (
                      <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={val}
                          onChange={(e) => updateField(setting.key, field, e.target.checked)}
                          className="accent-[#0F3D2E]"
                        />
                        Enabled
                      </label>
                    ) : isLong ? (
                      <textarea
                        rows={3}
                        value={val}
                        onChange={(e) => updateField(setting.key, field, e.target.value)}
                        className="w-full rounded-xl border border-[#DCE5DF] px-3.5 py-2 text-xs outline-none focus:border-forest-600"
                      />
                    ) : (
                      <input
                        type={isNum ? 'number' : 'text'}
                        step={isNum ? 'any' : undefined}
                        value={val ?? ''}
                        onChange={(e) =>
                          updateField(setting.key, field, isNum ? Number(e.target.value) : e.target.value)
                        }
                        className="w-full rounded-xl border border-[#DCE5DF] px-3.5 py-2 text-xs outline-none focus:border-forest-600"
                      />
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
