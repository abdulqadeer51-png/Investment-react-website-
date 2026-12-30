export function BrandLogo({ variant = 'dark', size = 'md', subtitle = 'Livestock Investment' }) {
  const isLight = variant === 'light'
  const iconSize = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10'
  const titleSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg'

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className={`${iconSize} relative flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-forest-800 via-forest-900 to-forest-950 shadow-md ring-1 ring-gold-400/50`}
      >
        <svg viewBox="0 0 36 36" className="h-6 w-6" fill="none" aria-hidden="true">
          {/* Stylized gold horns / crown & shield */}
          <path
            d="M8 12.5C6.5 9.5 8 6.5 11.5 6C12 8.8 13.8 10.5 18 10.5C22.2 10.5 24 8.8 24.5 6C28 6.5 29.5 9.5 28 12.5"
            stroke="#D9B056"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M11 14C11 11.8 14 10.5 18 10.5C22 10.5 25 11.8 25 14V21.5C25 26 21.8 29 18 29C14.2 29 11 26 11 21.5V14Z"
            fill="#1B6E4F"
            fillOpacity="0.45"
            stroke="#FFFFFF"
            strokeWidth="1.9"
          />
          <path
            d="M13.5 22.5C13.5 20.5 15.5 19.5 18 19.5C20.5 19.5 22.5 20.5 22.5 22.5C22.5 25 20.5 26.5 18 26.5C15.5 26.5 13.5 25 13.5 22.5Z"
            fill="#D9B056"
            fillOpacity="0.9"
          />
          <circle cx="15.8" cy="22.8" r="0.9" fill="#09261C" />
          <circle cx="20.2" cy="22.8" r="0.9" fill="#09261C" />
          <circle cx="14.7" cy="15.8" r="1.15" fill="#FFFFFF" />
          <circle cx="21.3" cy="15.8" r="1.15" fill="#FFFFFF" />
        </svg>
      </div>
      <div className="leading-tight">
        <div
          className={`${titleSize} font-extrabold tracking-tight ${isLight ? 'text-white' : 'text-forest-950'}`}
        >
          Many Cow <span className="text-gold-500">Farm</span>
        </div>
        {subtitle && (
          <div
            className={`text-[10px] font-semibold uppercase tracking-[0.16em] ${
              isLight ? 'text-forest-100/75' : 'text-slate-500'
            }`}
          >
            {subtitle}
          </div>
        )}
      </div>
    </div>
  )
}
