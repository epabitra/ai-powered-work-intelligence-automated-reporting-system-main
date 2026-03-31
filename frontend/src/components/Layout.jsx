import { useCallback, useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar.jsx'
import LogoMark from './LogoMark.jsx'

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

export default function Layout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const closeMobileMenu = useCallback(() => setMobileMenuOpen(false), [])

  useEffect(() => {
    if (!mobileMenuOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [mobileMenuOpen])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    const onResize = () => {
      if (window.matchMedia('(min-width: 1024px)').matches) setMobileMenuOpen(false)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  return (
    <div className="flex h-dvh min-h-0 max-h-dvh overflow-hidden bg-gradient-to-br from-surface-50 via-white to-brand-50/40">
      <header className="fixed left-0 right-0 top-0 z-30 flex h-14 items-center gap-3 border-b border-slate-200/70 bg-white/90 px-3 shadow-sm shadow-slate-900/[0.04] backdrop-blur-lg supports-[backdrop-filter]:bg-white/75 lg:hidden">
        <button
          type="button"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-700 transition-all duration-200 hover:bg-brand-50 hover:text-brand-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          aria-expanded={mobileMenuOpen}
          aria-controls="app-navigation"
          aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setMobileMenuOpen((o) => !o)}
        >
          <MenuIcon open={mobileMenuOpen} />
        </button>
        <div className="group flex min-w-0 flex-1 items-center gap-2.5 overflow-hidden">
          <LogoMark size="xs" className="shrink-0" />
          <span className="min-w-0 truncate bg-gradient-to-r from-slate-900 via-brand-800 to-slate-900 bg-clip-text text-sm font-bold tracking-tight text-transparent">
            Work Intel
          </span>
        </div>
      </header>

      <Sidebar mobileOpen={mobileMenuOpen} onMobileClose={closeMobileMenu} />

      <main className="min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-y-contain pt-14 lg:pt-0">
        <div className="app-content-glow min-h-full">
          <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-12">
            <div className="animate-fade-in">
              <Outlet />
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
