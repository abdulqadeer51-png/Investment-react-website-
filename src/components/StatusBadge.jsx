import { STATUS_STYLES } from '../lib/format'

export function StatusBadge({ status, label }) {
  const key = String(status || '').toLowerCase()
  const styles = STATUS_STYLES[key] || 'bg-slate-100 text-slate-700 border-slate-200'
  const text = label || (key ? key.charAt(0).toUpperCase() + key.slice(1) : 'Unknown')

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${styles}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
      {text}
    </span>
  )
}
