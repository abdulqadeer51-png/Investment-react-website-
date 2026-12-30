import { AlertTriangle, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { usePlatform } from '../context/PlatformContext'

export function RiskBanner({ compact = false, showLink = true, className = '' }) {
  const { settings } = usePlatform()
  const notice =
    settings?.risk_disclosure?.banner ||
    'Projected returns are illustrative estimates based on historical livestock and dairy operations and are not guaranteed. Actual returns depend on farm performance, milk yield, feed costs, livestock health, and market conditions.'

  return (
    <div
      className={`rounded-2xl border border-gold-200 bg-gold-50/90 ${
        compact ? 'px-4 py-3' : 'p-5'
      } ${className}`}
      role="note"
      aria-label="Investment risk disclosure"
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gold-100 text-gold-600">
          <AlertTriangle className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold uppercase tracking-wider text-gold-600">
            Risk &amp; Return Disclosure
          </p>
          <p className={`mt-1 text-slate-700 leading-relaxed ${compact ? 'text-xs' : 'text-sm'}`}>
            {notice}
          </p>
          {showLink && (
            <Link
              to="/risk-disclosure"
              className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-forest-800 hover:text-forest-600"
            >
              Read full risk disclosure &amp; terms
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
