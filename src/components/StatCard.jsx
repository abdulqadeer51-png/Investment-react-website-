export function StatCard({ label, value, subtitle, icon: Icon, accent = 'emerald', className = '' }) {
  const accentStyles = {
    emerald: 'bg-forest-50 text-forest-800 border-forest-100',
    gold: 'bg-gold-50 text-gold-600 border-gold-200',
    dark: 'bg-forest-900 text-gold-300 border-forest-800',
    sky: 'bg-sky-50 text-sky-700 border-sky-100',
    amber: 'bg-amber-50 text-amber-700 border-amber-100',
    rose: 'bg-rose-50 text-rose-700 border-rose-100',
  }

  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border border-[#DCE5DF] bg-white p-5 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:shadow-md ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
          <p className="mt-2 truncate text-2xl font-extrabold tracking-tight text-forest-950 tabular-nums">
            {value}
          </p>
          {subtitle && <p className="mt-1.5 text-xs font-medium text-slate-500">{subtitle}</p>}
        </div>
        {Icon && (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
              accentStyles[accent] || accentStyles.emerald
            }`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  )
}
