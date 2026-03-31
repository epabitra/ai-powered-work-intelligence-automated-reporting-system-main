import { useEffect, useState } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import client from '../api/client'
import { useAuth } from '../context/AuthContext.jsx'
import PageHeader from '../components/PageHeader.jsx'

function StatCard({ title, value, hint, accent }) {
  return (
    <div className="ui-card-interactive group relative overflow-hidden p-5 sm:p-7">
      <div
        className={`pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-[0.12] transition-transform duration-500 ease-out group-hover:scale-110 ${accent}`}
      />
      <div className="relative">
        <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">{title}</div>
        <div className="mt-3 text-3xl font-semibold tabular-nums tracking-tight text-slate-900 lg:text-4xl">
          {value}
        </div>
        {hint && <div className="mt-2 text-xs text-slate-500">{hint}</div>}
      </div>
    </div>
  )
}

const chartTooltipStyle = {
  backgroundColor: 'rgba(255,255,255,0.96)',
  border: '1px solid rgb(226 232 240)',
  borderRadius: '12px',
  boxShadow: '0 10px 40px -12px rgb(15 23 42 / 0.15)',
  padding: '10px 14px',
}

export default function DashboardPage() {
  const { token } = useAuth()
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!token) return
    let cancelled = false
    setError('')
    setStats(null)
    ;(async () => {
      try {
        const { data } = await client.get('/api/dashboard/stats')
        if (!cancelled) setStats(data)
      } catch (e) {
        if (!cancelled) setError('Could not load dashboard')
      }
    })()
    return () => {
      cancelled = true
    }
  }, [token])

  const chartData =
    stats?.productivityTrend?.map((p) => ({
      date: p.date,
      hours: Number(p.hours),
    })) || []

  return (
    <div className="ui-page">
      <PageHeader
        title="Dashboard"
        description="Productivity and workload signals for your scope. Metrics use a rolling window (about the last 14 days) unless your API adds date filters."
      />

      {error && <div className="ui-alert-error">{error}</div>}

      {!stats && !error && (
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white px-8 py-12 shadow-card">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand-200 border-t-brand-600" />
          <span className="text-sm font-medium text-slate-600">Loading your metrics…</span>
        </div>
      )}

      {stats && (
        <>
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            <div className="animate-fade-in-up" style={{ animationDelay: '0ms' }}>
              <StatCard
                title="Total hours"
                value={Number(stats.totalHours).toFixed(1)}
                hint="In the current window"
                accent="bg-brand-500"
              />
            </div>
            <div className="animate-fade-in-up" style={{ animationDelay: '75ms' }}>
              <StatCard title="Tasks completed" value={stats.tasksCompleted} accent="bg-emerald-500" />
            </div>
            <div className="animate-fade-in-up" style={{ animationDelay: '150ms' }}>
              <StatCard title="In progress" value={stats.tasksInProgress} accent="bg-sky-500" />
            </div>
            <div className="animate-fade-in-up" style={{ animationDelay: '225ms' }}>
              <StatCard title="Blocked" value={stats.tasksBlocked} accent="bg-amber-500" />
            </div>
          </div>

          <section
            className="animate-fade-in-up ui-card !p-5 sm:!p-8 lg:!p-10"
            style={{ animationDelay: '280ms' }}
          >
            <div className="mb-6 sm:mb-8">
              <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">Productivity trend</h2>
              <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                Hours logged per day in the selected range
              </p>
            </div>
            <div className="h-64 w-full min-h-[220px] sm:h-80 sm:min-h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 8, right: 4, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="hoursFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6366f1" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="4 8" stroke="#e2e8f0" vertical={false} />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                    dy={8}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                    width={36}
                  />
                  <Tooltip
                    contentStyle={chartTooltipStyle}
                    labelStyle={{ fontWeight: 600, color: '#0f172a', marginBottom: 4 }}
                    itemStyle={{ color: '#4f46e5', fontWeight: 600 }}
                    formatter={(v) => [`${v} h`, 'Hours']}
                  />
                  <Area
                    type="monotone"
                    dataKey="hours"
                    stroke="#4f46e5"
                    strokeWidth={2.5}
                    fill="url(#hoursFill)"
                    dot={false}
                    activeDot={{ r: 5, fill: '#4f46e5', stroke: '#fff', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>
        </>
      )}
    </div>
  )
}
