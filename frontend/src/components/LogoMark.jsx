/**
 * Brand mark: gradient tile + ascending bars (work / intelligence signal).
 * Sizes tuned for nav, sidebar, and mobile header.
 */
const sizeMap = {
  xs: 'h-8 w-8 rounded-[10px]',
  sm: 'h-9 w-9 rounded-xl',
  md: 'h-11 w-11 rounded-2xl',
  lg: 'h-14 w-14 rounded-2xl',
}

export default function LogoMark({ size = 'md', className = '' }) {
  const dim = sizeMap[size] || sizeMap.md
  return (
    <div
      className={`logo-mark relative flex shrink-0 items-center justify-center bg-gradient-to-br from-brand-500 via-violet-600 to-cyan-500 shadow-lg shadow-brand-600/20 ring-1 ring-inset ring-white/30 transition-transform duration-300 ease-out group-hover:scale-[1.04] ${dim} ${className}`}
      aria-hidden
    >
      <svg viewBox="0 0 32 32" className="h-[58%] w-[58%]" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="4" y="19" width="6" height="9" rx="1.75" fill="white" fillOpacity="0.95" />
        <rect x="13" y="13" width="6" height="15" rx="1.75" fill="white" fillOpacity="0.95" />
        <rect x="22" y="7" width="6" height="21" rx="1.75" fill="white" fillOpacity="0.95" />
      </svg>
    </div>
  )
}

/** Sidebar / app chrome: mark + two-line wordmark (wrap with <Link className="group"> for hover) */
export function LogoWordmark({
  size = 'md',
  title = 'Work Intel',
  subtitle = 'Operations',
  className = '',
}) {
  return (
    <div className={`flex min-w-0 items-center gap-3 ${className}`}>
      <LogoMark size={size} />
      <div className="min-w-0">
        <div className="bg-gradient-to-r from-brand-600 via-violet-600 to-cyan-600 bg-clip-text text-[0.65rem] font-bold uppercase tracking-[0.2em] text-transparent">
          {title}
        </div>
        <div className="mt-0.5 truncate text-base font-semibold tracking-tight text-slate-900">{subtitle}</div>
      </div>
    </div>
  )
}

/** Marketing nav: mark + single strong wordmark */
export function LogoWordmarkInline({ className = '' }) {
  return (
    <div className={`flex min-w-0 items-center gap-2.5 sm:gap-3 ${className}`}>
      <LogoMark size="sm" />
      <span className="truncate bg-gradient-to-r from-slate-900 via-brand-800 to-slate-900 bg-clip-text text-base font-bold tracking-tight text-transparent sm:text-lg">
        Work Intel
      </span>
    </div>
  )
}
