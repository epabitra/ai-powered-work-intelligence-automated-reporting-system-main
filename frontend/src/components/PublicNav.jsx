import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { LogoWordmarkInline } from './LogoMark.jsx'

const navLink =
  'block rounded-xl px-4 py-3 text-base font-medium text-slate-700 transition-colors duration-200 hover:bg-slate-100 hover:text-slate-900'

const desktopNavLink =
  'rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-all duration-200 hover:bg-brand-50/80 hover:text-brand-900'

function MenuIcon({ open }) {
  return (
    <svg
      className="h-6 w-6"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.75}
      aria-hidden
    >
      {open ? (
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
      ) : (
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
      )}
    </svg>
  )
}

export default function PublicNav() {
  const { isAuthenticated } = useAuth()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [open])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    const onResize = () => {
      if (window.matchMedia('(min-width: 768px)').matches) setOpen(false)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const close = () => setOpen(false)

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/60 bg-white/80 shadow-sm shadow-slate-900/[0.03] backdrop-blur-lg supports-[backdrop-filter]:bg-white/75">
      <div className="mx-auto flex h-14 min-h-[3.5rem] max-w-6xl items-center justify-between gap-3 px-4 sm:h-16 sm:px-6 lg:px-8">
        <Link
          to="/"
          onClick={close}
          className="group min-w-0 transition-opacity duration-300 hover:opacity-95"
        >
          <LogoWordmarkInline />
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `${desktopNavLink} ${isActive ? 'bg-brand-100/80 font-semibold text-brand-800 ring-1 ring-brand-200/60' : ''}`
            }
          >
            Home
          </NavLink>
          {!isAuthenticated && (
            <>
              <NavLink
                to="/login"
                className={({ isActive }) =>
                  `${desktopNavLink} ${isActive ? 'bg-brand-100/80 font-semibold text-brand-800 ring-1 ring-brand-200/60' : ''}`
                }
              >
                Log in
              </NavLink>
              <NavLink
                to="/signup"
                className={({ isActive }) =>
                  `ml-1 rounded-xl px-4 py-2 text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-brand-700 to-violet-700 text-white shadow-md'
                      : 'bg-gradient-to-r from-brand-600 to-brand-500 text-white shadow-md shadow-brand-600/30 hover:from-brand-700 hover:to-brand-600'
                  }`
                }
              >
                Sign up
              </NavLink>
            </>
          )}
          {isAuthenticated && (
            <Link
              to="/app/dashboard"
              className="ml-2 rounded-xl bg-gradient-to-r from-slate-900 to-slate-800 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-slate-900/25 transition-all duration-200 hover:from-slate-800 hover:to-slate-700"
            >
              Open app
            </Link>
          )}
        </nav>

        <button
          type="button"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-700 transition-all duration-200 hover:bg-brand-50 hover:text-brand-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 md:hidden"
          aria-expanded={open}
          aria-controls="public-nav-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((o) => !o)}
        >
          <MenuIcon open={open} />
        </button>
      </div>

      <div
        id="public-nav-menu"
        className={`fixed inset-x-0 top-14 z-40 border-b border-slate-200 bg-white shadow-lg transition-all duration-200 ease-out md:hidden sm:top-16 ${
          open
            ? 'visible max-h-[min(100vh-3.5rem,32rem)] opacity-100'
            : 'pointer-events-none invisible max-h-0 overflow-hidden opacity-0'
        }`}
        aria-hidden={!open}
      >
        <nav className="flex max-h-[min(100vh-4rem,28rem)] flex-col gap-1 overflow-y-auto overscroll-contain p-4 pb-6" aria-label="Mobile">
          <NavLink
            to="/"
            end
            onClick={close}
            className={({ isActive }) => `${navLink} ${isActive ? 'bg-brand-50 text-brand-800' : ''}`}
          >
            Home
          </NavLink>
          {!isAuthenticated && (
            <>
              <NavLink
                to="/login"
                onClick={close}
                className={({ isActive }) => `${navLink} ${isActive ? 'bg-brand-50 text-brand-800' : ''}`}
              >
                Log in
              </NavLink>
              <NavLink
                to="/signup"
                onClick={close}
                className={({ isActive }) =>
                  `mt-2 rounded-xl px-4 py-3.5 text-center text-base font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-brand-700 text-white'
                      : 'bg-brand-600 text-white shadow-md shadow-brand-600/20 hover:bg-brand-700'
                  }`
                }
              >
                Sign up
              </NavLink>
            </>
          )}
          {isAuthenticated && (
            <Link
              to="/app/dashboard"
              onClick={close}
              className="mt-2 rounded-xl bg-gradient-to-r from-slate-900 to-slate-800 px-4 py-3.5 text-center text-base font-semibold text-white shadow-md shadow-slate-900/25 transition-all duration-200 hover:from-slate-800 hover:to-slate-700"
            >
              Open app
            </Link>
          )}
        </nav>
      </div>

      {open && (
        <button
          type="button"
          className="fixed inset-0 top-14 z-30 bg-slate-900/35 backdrop-blur-[1px] sm:top-16 md:hidden"
          aria-label="Close menu"
          onClick={close}
        />
      )}
    </header>
  )
}
