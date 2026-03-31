import { useCallback, useEffect, useState } from 'react'
import client from '../api/client'
import { useAuth } from '../context/AuthContext.jsx'
import PageHeader from '../components/PageHeader.jsx'

export default function ReportsPage() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'ADMIN'

  const [rows, setRows] = useState([])
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)

  const [empRows, setEmpRows] = useState([])
  const [empPage, setEmpPage] = useState(0)
  const [empTotalPages, setEmpTotalPages] = useState(0)

  const [error, setError] = useState('')
  const [jobMsg, setJobMsg] = useState('')
  const [jobErr, setJobErr] = useState('')
  const [jobLoading, setJobLoading] = useState(false)

  const loadTeam = useCallback(async () => {
    setError('')
    const { data } = await client.get('/api/reports', {
      params: { page, size: 10, sort: 'reportDate,desc' },
    })
    setRows(data.content || [])
    setTotalPages(data.totalPages ?? 0)
  }, [page])

  const loadEmp = useCallback(async () => {
    setError('')
    const { data } = await client.get('/api/employee-summaries', {
      params: { page: empPage, size: 10, sort: 'summaryDate,desc' },
    })
    setEmpRows(data.content || [])
    setEmpTotalPages(data.totalPages ?? 0)
  }, [empPage])

  useEffect(() => {
    loadTeam().catch((e) => setError(e.response?.data?.message || 'Unable to load team reports'))
  }, [loadTeam])

  useEffect(() => {
    loadEmp().catch((e) => setError(e.response?.data?.message || 'Unable to load employee summaries'))
  }, [loadEmp])

  const runDailyJobToday = async () => {
    setJobErr('')
    setJobMsg('')
    setJobLoading(true)
    try {
      await client.post('/api/admin/jobs/daily-report')
      setJobMsg('Daily report job ran for today. Refresh this page to see new data.')
      await loadTeam()
      await loadEmp()
    } catch (e) {
      setJobErr(e.response?.data?.message || 'Job trigger failed')
    } finally {
      setJobLoading(false)
    }
  }

  const renderTeamCard = (r, i) => (
    <article
      key={r.id}
      className="ui-card-interactive animate-fade-in-up"
      style={{ animationDelay: `${Math.min(i * 80, 400)}ms` }}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">
            Team report · {r.reportDate}
          </h2>
          <p className="mt-1 font-mono text-xs text-slate-400">{r.uuid}</p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="ui-btn-secondary shrink-0 print:hidden"
        >
          Print / Save as PDF
        </button>
      </div>
      <pre className="mt-4 max-h-[28rem] overflow-auto whitespace-pre-wrap rounded-xl border border-slate-100 bg-slate-50/80 p-4 text-xs leading-relaxed text-slate-800 shadow-inner print:max-h-none sm:mt-6 sm:p-6 sm:text-sm">
        {r.summaryText}
      </pre>
    </article>
  )

  const renderEmpCard = (r, i) => (
    <article
      key={r.id}
      className="ui-card-interactive animate-fade-in-up border-l-4 border-l-sky-400/80"
      style={{ animationDelay: `${Math.min(i * 80, 400)}ms` }}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h2 className="break-words text-lg font-semibold text-slate-900 sm:text-xl">
            Employee snapshot · {r.userName} · {r.summaryDate}
          </h2>
          <p className="mt-1 font-mono text-xs text-slate-400">{r.uuid}</p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="ui-btn-secondary shrink-0 print:hidden"
        >
          Print / Save as PDF
        </button>
      </div>
      <pre className="mt-4 max-h-[28rem] overflow-auto whitespace-pre-wrap rounded-xl border border-slate-100 bg-slate-50/80 p-4 text-xs leading-relaxed text-slate-800 shadow-inner print:max-h-none sm:mt-6 sm:p-6 sm:text-sm">
        {r.summaryText}
      </pre>
    </article>
  )

  return (
    <div className="ui-page">
      <PageHeader
        title="Stored reports"
        description="Team rows come from the daily scheduler or from AI Summaries (Save). Employee snapshots are saved from AI Summaries. Cron time uses workintel.scheduler.zone (default Asia/Kolkata, IST)."
      />

      {isAdmin && (
        <div className="flex flex-col gap-4 rounded-2xl border border-slate-200/90 bg-white px-4 py-4 shadow-sm sm:flex-row sm:flex-wrap sm:items-center sm:px-6">
          <p className="min-w-0 flex-1 text-sm leading-relaxed text-slate-600">
            Run the same job as the scheduler for <span className="font-semibold text-slate-800">today</span>{' '}
            (generate summary, save team report, send email if mail is enabled).
          </p>
          <button
            type="button"
            disabled={jobLoading}
            className="ui-btn-dark w-full shrink-0 sm:w-auto"
            onClick={runDailyJobToday}
          >
            {jobLoading ? 'Running…' : 'Run daily job (today)'}
          </button>
        </div>
      )}
      {jobMsg && <div className="ui-alert-success">{jobMsg}</div>}
      {jobErr && <div className="ui-alert-error">{jobErr}</div>}

      {error && <div className="ui-alert-error">{error}</div>}

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">Team daily reports</h2>
        <div className="space-y-8">
          {rows.map((r, i) => renderTeamCard(r, i))}
          {rows.length === 0 && !error && (
            <div className="animate-fade-in-up rounded-2xl border-2 border-dashed border-slate-200/90 bg-white/70 px-8 py-12 text-center shadow-sm backdrop-blur-sm">
              <p className="text-base font-medium text-slate-700">No team reports stored yet</p>
              <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-slate-500">
                They appear after the scheduler runs, after an admin triggers the daily job, or when you{' '}
                <span className="font-medium text-slate-700">Save to stored reports</span> from AI Summaries.
              </p>
            </div>
          )}
        </div>
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-4 text-sm shadow-card sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span className="font-medium text-slate-700">
            Page <span className="tabular-nums">{page + 1}</span> of{' '}
            <span className="tabular-nums">{Math.max(totalPages, 1)}</span>
          </span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={page <= 0}
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 font-semibold text-slate-700 transition-all duration-200 hover:bg-white disabled:pointer-events-none disabled:opacity-35"
              onClick={() => setPage((p) => Math.max(0, p - 1))}
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages - 1}
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 font-semibold text-slate-700 transition-all duration-200 hover:bg-white disabled:pointer-events-none disabled:opacity-35"
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        </div>
      </section>

      <section className="mt-10 space-y-4 sm:mt-14">
        <h2 className="text-lg font-semibold text-slate-900">Employee summary snapshots</h2>
        <p className="text-sm text-slate-600">
          Saved from AI Summaries (&quot;Save employee snapshot&quot;). One row per employee per date; saving again
          replaces the text.
        </p>
        <div className="space-y-8">
          {empRows.map((r, i) => renderEmpCard(r, i))}
          {empRows.length === 0 && !error && (
            <div className="animate-fade-in-up rounded-2xl border-2 border-dashed border-slate-200/90 bg-white/70 px-8 py-12 text-center shadow-sm backdrop-blur-sm">
              <p className="text-base font-medium text-slate-700">No employee snapshots yet</p>
              <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-slate-500">
                Generate an employee summary on the AI Summaries page, then use{' '}
                <span className="font-medium text-slate-700">Save employee snapshot</span>.
              </p>
            </div>
          )}
        </div>
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-4 text-sm shadow-card sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span className="font-medium text-slate-700">
            Page <span className="tabular-nums">{empPage + 1}</span> of{' '}
            <span className="tabular-nums">{Math.max(empTotalPages, 1)}</span>
          </span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={empPage <= 0}
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 font-semibold text-slate-700 transition-all duration-200 hover:bg-white disabled:pointer-events-none disabled:opacity-35"
              onClick={() => setEmpPage((p) => Math.max(0, p - 1))}
            >
              Previous
            </button>
            <button
              type="button"
              disabled={empPage >= empTotalPages - 1}
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 font-semibold text-slate-700 transition-all duration-200 hover:bg-white disabled:pointer-events-none disabled:opacity-35"
              onClick={() => setEmpPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
