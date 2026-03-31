import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import PublicNav from '../components/PublicNav.jsx'
import { LogoWordmarkInline } from '../components/LogoMark.jsx'

function FeatureCard({ title, description, icon }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 p-6 shadow-card backdrop-blur-sm transition-all duration-300 ease-out motion-safe:hover:-translate-y-1 hover:border-brand-200/90 hover:shadow-card-hover hover:ring-1 hover:ring-brand-200/50 sm:p-8">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-brand-500/[0.07] via-violet-500/[0.05] to-cyan-500/[0.06] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      <div className="relative">
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500/12 via-violet-500/10 to-accent-400/10 text-brand-600 shadow-inner-soft ring-1 ring-brand-200/40 transition-all duration-300 motion-safe:group-hover:scale-105 motion-safe:group-hover:shadow-md motion-safe:group-hover:ring-brand-300/60">
          {icon}
        </div>
        <h3 className="text-lg font-semibold text-slate-900 transition-colors duration-200 group-hover:text-brand-900">
          {title}
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">{description}</p>
      </div>
    </div>
  )
}

export default function HomePage() {
  const { isAuthenticated } = useAuth()

  return (
    <div className="min-h-screen bg-gradient-to-b from-surface-50 via-white to-brand-50/30">
      <PublicNav />

      <main>
        <section className="relative overflow-hidden px-4 pb-20 pt-16 sm:px-6 sm:pb-28 sm:pt-20 lg:px-8 lg:pt-24">
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute left-1/2 top-0 h-[480px] w-[800px] -translate-x-1/2 rounded-full bg-gradient-to-r from-brand-200/40 via-violet-200/35 to-cyan-200/30 blur-3xl motion-safe:animate-mesh" />
            <div className="absolute -right-24 top-1/3 h-72 w-72 rounded-full bg-gradient-to-br from-violet-300/25 to-transparent blur-3xl" />
            <div className="absolute -left-16 bottom-0 h-64 w-64 rounded-full bg-gradient-to-tr from-cyan-300/20 to-transparent blur-3xl" />
          </div>
          <div className="relative mx-auto max-w-4xl text-center">
            <p className="animate-fade-in-up text-xs font-bold uppercase tracking-[0.2em] text-brand-600">
              Work intelligence platform
            </p>
            <h1 className="animate-fade-in-up mt-6 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.25rem] lg:leading-[1.1]">
              Daily work logs, AI summaries, and reports your leaders actually read.
            </h1>
            <p
              className="animate-fade-in-up mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-600"
              style={{ animationDelay: '80ms' }}
            >
              Give teams a calm place to capture tasks and hours. Let automation turn activity into clear
              narratives—without another spreadsheet.
            </p>
            <div
              className="animate-fade-in-up mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
              style={{ animationDelay: '140ms' }}
            >
              {isAuthenticated ? (
                <Link to="/app/dashboard" className="ui-btn-primary min-w-[200px] px-8 py-3.5 text-base">
                  Go to dashboard
                </Link>
              ) : (
                <>
                  <Link to="/signup" className="ui-btn-primary min-w-[200px] px-8 py-3.5 text-base">
                    Create free account
                  </Link>
                  <Link
                    to="/login"
                    className="min-w-[200px] rounded-xl border-2 border-slate-200 bg-white px-8 py-3.5 text-center text-base font-semibold text-slate-800 shadow-sm transition-all duration-200 hover:border-slate-300 hover:bg-slate-50"
                  >
                    Log in
                  </Link>
                </>
              )}
            </div>
          </div>
        </section>

        <section className="border-y border-slate-200/80 bg-white/60 px-4 py-14 backdrop-blur-sm sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-6xl gap-10 sm:grid-cols-3">
            {[
              { k: 'Structured', v: 'Tasks, hours, status—normalized and auditable.' },
              { k: 'Automated', v: 'Scheduled reports and optional OpenAI narratives.' },
              { k: 'Role-aware', v: 'Employees, managers, and admins each see the right scope.' },
            ].map((item, i) => (
              <div
                key={item.k}
                className="animate-fade-in-up text-center sm:text-left"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <div className="text-2xl font-semibold tabular-nums text-brand-600">{item.k}</div>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.v}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-slate-900">Built for operations teams</h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Everything you need to run a lightweight reporting rhythm—without enterprise bloat.
            </p>
          </div>
          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            <FeatureCard
              title="Daily work logs"
              description="Capture task name, description, hours, and status in one flow. Sort, filter, and paginate when you need the full picture."
              icon={
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                  />
                </svg>
              }
            />
            <FeatureCard
              title="Dashboards & trends"
              description="See total hours, completion mix, and productivity trends so you can spot drift before it becomes a surprise."
              icon={
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6M12 19v-10M15 19v-3M5 21h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
              }
            />
            <FeatureCard
              title="AI summaries"
              description="Turn raw logs into achievements, blockers, and a concise narrative—per employee or for the whole team."
              icon={
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              }
            />
            <FeatureCard
              title="Email to managers"
              description="A daily job can assemble the report and deliver it to team leads—Summary, breakdown, and blocker alerts included."
              icon={
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
              }
            />
            <FeatureCard
              title="Secure access"
              description="JWT authentication, role-based routes, and clean audit fields on every record—ready for a corporate rollout."
              icon={
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                  />
                </svg>
              }
            />
            <FeatureCard
              title="Admin controls"
              description="Provision users and roles, trigger jobs on demand, and keep the dataset consistent with Flyway-backed schemas."
              icon={
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                  />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              }
            />
          </div>
        </section>

        <section className="border-t border-slate-200/80 bg-gradient-to-br from-brand-600 via-violet-700 to-brand-800 px-4 py-16 sm:px-6 lg:py-20">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-2xl font-semibold text-white sm:text-3xl">Ready to streamline reporting?</h2>
            <p className="mt-4 text-brand-100">
              Create an employee account in seconds, or sign in if your organization already invited you.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              {!isAuthenticated ? (
                <>
                  <Link
                    to="/signup"
                    className="inline-flex min-w-[180px] items-center justify-center rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-brand-700 shadow-lg transition-all duration-200 hover:bg-brand-50"
                  >
                    Sign up free
                  </Link>
                  <Link
                    to="/login"
                    className="inline-flex min-w-[180px] items-center justify-center rounded-xl border-2 border-white/40 bg-transparent px-6 py-3.5 text-sm font-semibold text-white transition-all duration-200 hover:bg-white/10"
                  >
                    Log in
                  </Link>
                </>
              ) : (
                <Link
                  to="/app/dashboard"
                  className="inline-flex min-w-[200px] items-center justify-center rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-brand-700 shadow-lg transition-all duration-200 hover:bg-brand-50"
                >
                  Continue to app
                </Link>
              )}
            </div>
          </div>
        </section>

        <footer className="border-t border-slate-200/80 bg-gradient-to-b from-slate-50/90 to-white px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-8 sm:flex-row">
            <Link to="/" className="group transition-opacity duration-200 hover:opacity-90">
              <LogoWordmarkInline />
            </Link>
            <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-slate-600">
              <Link to="/" className="transition-colors hover:text-brand-600">
                Home
              </Link>
              <Link to="/login" className="transition-colors hover:text-brand-600">
                Log in
              </Link>
              <Link to="/signup" className="transition-colors hover:text-brand-600">
                Sign up
              </Link>
            </div>
            <p className="text-center text-xs text-slate-500 sm:text-right">
              © {new Date().getFullYear()} Work Intel. Internal operations demo.
            </p>
          </div>
        </footer>
      </main>
    </div>
  )
}
