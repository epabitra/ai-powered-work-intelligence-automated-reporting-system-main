import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { LogoWordmark } from './LogoMark.jsx'

const iconClass = 'h-5 w-5 shrink-0 opacity-80'

function IconDashboard() {
  return (
    <svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.75}
        d="M4 5a1 1 0 011-1h4a1 1 0 011 1v5a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v2a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zM14 13a1 1 0 011-1h4a1 1 0 011 1v6a1 1 0 01-1 1h-4a1 1 0 01-1-1v-6z"
      />
    </svg>
  )
}

function IconLogs() {
  return (
    <svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.75}
        d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
      />
    </svg>
  )
}

function IconAi() {
  return (
    <svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  )
}

function IconReports() {
  return (
    <svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.75}
        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
      />
    </svg>
  )
}

function IconUsers() {
  return (
    <svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.75}
        d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
      />
    </svg>
  )
}

function NavItem({ to, icon: Icon, children, onNavigate }) {
  return (
    <NavLink
      to={to}
      onClick={onNavigate}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-300 ease-out ${
          isActive
            ? 'bg-gradient-to-r from-brand-600 to-brand-500 text-white shadow-md shadow-brand-600/30 ring-1 ring-white/15'
            : 'text-slate-600 hover:translate-x-0.5 hover:bg-gradient-to-r hover:from-slate-50 hover:to-brand-50/40 hover:text-slate-900'
        }`
      }
    >
      <Icon />
      <span>{children}</span>
    </NavLink>
  )
}

export default function Sidebar({ mobileOpen, onMobileClose }) {
  const { user, logout } = useAuth()
  const privileged = user?.role === 'ADMIN' || user?.role === 'MANAGER'
  const initial = user?.name?.charAt(0)?.toUpperCase() || '?'

  const closeIfMobile = () => {
    if (window.matchMedia('(max-width: 1023px)').matches) {
      onMobileClose?.()
    }
  }

  return (
    <>
      <button
        type="button"
        className={`fixed inset-0 z-40 bg-slate-900/45 backdrop-blur-[2px] transition-opacity duration-200 lg:hidden ${
          mobileOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        aria-hidden={!mobileOpen}
        tabIndex={-1}
        aria-label="Close navigation menu"
        onClick={onMobileClose}
      />

      <aside
        id="app-navigation"
        className={`fixed left-0 top-0 z-50 flex h-dvh max-h-dvh w-[min(18rem,88vw)] shrink-0 flex-col border-r border-slate-200/60 bg-gradient-to-b from-white via-white to-brand-50/30 shadow-xl shadow-slate-900/5 transition-transform duration-300 ease-out supports-[backdrop-filter]:bg-white/95 lg:static lg:top-auto lg:z-auto lg:h-full lg:max-h-screen lg:w-[17.5rem] lg:max-h-none lg:translate-x-0 lg:self-stretch lg:bg-gradient-to-b lg:from-white lg:via-slate-50/40 lg:to-brand-50/20 lg:shadow-sm lg:backdrop-blur-md ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="border-b border-slate-100/80 bg-white/50 px-5 py-6 backdrop-blur-sm sm:px-6 sm:py-8">
          <Link
            to="/"
            onClick={closeIfMobile}
            className="group flex rounded-xl outline-none transition-all duration-300 hover:opacity-95 focus-visible:ring-4 focus-visible:ring-brand-400/35"
            title="Back to marketing home"
          >
            <LogoWordmark size="md" />
          </Link>
        </div>

        <nav className="flex flex-1 flex-col gap-1.5 overflow-y-auto overscroll-contain px-3 py-4 sm:px-4 sm:py-6">
          <NavItem to="/app/dashboard" icon={IconDashboard} onNavigate={closeIfMobile}>
            Dashboard
          </NavItem>
          <NavItem to="/app/work-logs" icon={IconLogs} onNavigate={closeIfMobile}>
            Work logs
          </NavItem>
          <NavItem to="/app/ai" icon={IconAi} onNavigate={closeIfMobile}>
            AI summaries
          </NavItem>
          {privileged && (
            <NavItem to="/app/reports" icon={IconReports} onNavigate={closeIfMobile}>
              Stored reports
            </NavItem>
          )}
          {user?.role === 'ADMIN' && (
            <NavItem to="/app/users" icon={IconUsers} onNavigate={closeIfMobile}>
              Users
            </NavItem>
          )}
        </nav>

        <div className="shrink-0 border-t border-slate-100 p-4 sm:p-5 max-lg:pb-[max(2.75rem,calc(env(safe-area-inset-bottom,0px)+1.25rem))] lg:p-5">
          <div className="flex items-center gap-3 rounded-xl border border-slate-100/80 bg-gradient-to-br from-slate-50 to-brand-50/30 p-3 shadow-sm ring-1 ring-slate-200/40 transition-all duration-300 hover:shadow-md">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-brand-100 to-violet-100 text-sm font-bold text-brand-800 shadow-inner">
              {initial}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold text-slate-900">{user?.name}</div>
              <div className="truncate text-xs text-slate-500">{user?.email}</div>
              <span className="mt-1 inline-block rounded-md bg-brand-100 px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-wide text-brand-800">
                {user?.role}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              closeIfMobile()
              logout()
            }}
            className="mt-4 w-full rounded-xl border border-slate-200/90 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition-all duration-200 hover:border-brand-200 hover:bg-brand-50/50 hover:text-brand-900 active:scale-[0.98]"
          >
            Sign out
          </button>
        </div>
      </aside>
    </>
  )
}
