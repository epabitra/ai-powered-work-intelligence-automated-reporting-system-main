import { useEffect, useState } from 'react'
import client from '../api/client'
import { useAuth } from '../context/AuthContext.jsx'
import PageHeader from '../components/PageHeader.jsx'

export default function AiSummariesPage() {
  const { user } = useAuth()
  const privileged = user?.role === 'ADMIN' || user?.role === 'MANAGER'
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [targetUserId, setTargetUserId] = useState('')
  const [users, setUsers] = useState([])
  const [teamOut, setTeamOut] = useState('')
  const [empOut, setEmpOut] = useState('')
  const [flags, setFlags] = useState({ team: false, emp: false })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')

  useEffect(() => {
    if (!privileged) return
    client
      .get('/api/users', { params: { page: 0, size: 200, sort: 'name' } })
      .then((r) => {
        const list = r.data.content || []
        setUsers(list)
        setTargetUserId((prev) => {
          if (prev) return prev
          if (!list.length) return ''
          const self = list.find((u) => u.id === user.id)
          return String((self || list[0]).id)
        })
      })
      .catch(() => {})
  }, [privileged, user?.id])

  useEffect(() => {
    if (privileged) return
    setTargetUserId(String(user.id))
  }, [privileged, user?.id])

  const errMsg = (e) =>
    e.response?.data?.message ||
    (Array.isArray(e.response?.data?.details) && e.response.data.details[0]) ||
    'Request failed'

  const runTeam = async () => {
    setError('')
    setInfo('')
    setLoading(true)
    try {
      const { data } = await client.post('/api/ai/summaries/team', { date })
      setTeamOut(data.summary)
      setFlags((f) => ({ ...f, team: data.generatedByAi }))
    } catch (e) {
      setError(errMsg(e) || 'Team summary failed')
    } finally {
      setLoading(false)
    }
  }

  const saveTeamReport = async () => {
    setError('')
    setInfo('')
    try {
      await client.post('/api/reports', { reportDate: date, summaryText: teamOut })
      setInfo('Team summary saved to Stored reports.')
    } catch (e) {
      setError(errMsg(e) || 'Could not save report')
    }
  }

  const emailTeamReport = async () => {
    setError('')
    setInfo('')
    try {
      await client.post('/api/reports/email', { reportDate: date, summaryText: teamOut })
      setInfo('Report email sent to managers and admins.')
    } catch (e) {
      setError(errMsg(e) || 'Could not send email')
    }
  }

  const saveEmployeeSnapshot = async () => {
    setError('')
    setInfo('')
    try {
      const body = { summaryDate: date, summaryText: empOut }
      if (privileged) body.userId = Number(targetUserId)
      await client.post('/api/employee-summaries', body)
      setInfo('Employee summary saved. Managers can open Stored reports to view snapshots.')
    } catch (e) {
      setError(errMsg(e) || 'Could not save employee summary')
    }
  }

  const runEmployee = async () => {
    setError('')
    setInfo('')
    setLoading(true)
    try {
      const body = { date }
      if (privileged) body.userId = Number(targetUserId)
      const { data } = await client.post('/api/ai/summaries/employee', body)
      setEmpOut(data.summary)
      setFlags((f) => ({ ...f, emp: data.generatedByAi }))
    } catch (e) {
      setError(e.response?.data?.message || 'Employee summary failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="ui-page">
      <PageHeader
        title="AI summaries"
        description="Generate narratives from work logs. Use Save to write team summaries into Stored reports, or Email to notify managers and admins (requires MAIL_ENABLED and SMTP on the server)."
      />

      <section className="ui-card animate-fade-in-up">
        <label className="ui-label" htmlFor="summary-date">
          Report date
        </label>
        <input
          id="summary-date"
          type="date"
          className="ui-input w-full max-w-full sm:max-w-xs"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
          aria-required="true"
        />
      </section>

      {info && <div className="ui-alert-success">{info}</div>}
      {error && <div className="ui-alert-error">{error}</div>}

      {privileged && (
        <section className="ui-card-interactive animate-fade-in-up space-y-6" style={{ animationDelay: '60ms' }}>
          <div className="flex flex-col gap-4 sm:gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">Team summary</h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
                Aggregates every active log for the selected date across the organization.
              </p>
            </div>
            <button
              type="button"
              disabled={loading}
              className="ui-btn-primary w-full shrink-0 sm:w-auto"
              onClick={runTeam}
            >
              {loading ? 'Working…' : 'Generate team summary'}
            </button>
          </div>
          {teamOut && (
            <div className="animate-fade-in border-t border-slate-100 pt-6">
              <div className="mb-3 inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-slate-600">
                {flags.team ? 'Model output' : 'Template / fallback'}
              </div>
              <pre className="max-h-96 overflow-auto whitespace-pre-wrap rounded-xl border border-slate-100 bg-slate-50/90 p-4 text-xs leading-relaxed text-slate-800 sm:p-6 sm:text-sm">
                {teamOut}
              </pre>
              <div className="mt-4 flex flex-col gap-3 print:hidden sm:flex-row sm:flex-wrap">
                <button type="button" className="ui-btn-primary w-full sm:w-auto" onClick={saveTeamReport}>
                  Save to stored reports
                </button>
                <button type="button" className="ui-btn-secondary w-full sm:w-auto" onClick={emailTeamReport}>
                  Email managers &amp; admins
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      <section className="ui-card-interactive animate-fade-in-up space-y-6" style={{ animationDelay: '120ms' }}>
        <div className="flex flex-col gap-4 sm:gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-xl min-w-0">
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">Employee summary</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {privileged
                ? 'Select any employee to summarize their day.'
                : 'Summarize your own logs for the selected date.'}
            </p>
          </div>
          <div className="flex w-full flex-col gap-4 sm:w-auto sm:flex-row sm:items-end">
            {privileged && (
              <div className="min-w-0 sm:min-w-[220px]">
                <label className="ui-label" htmlFor="emp-pick">
                  Employee
                </label>
                <select
                  id="emp-pick"
                  className="ui-select w-full"
                  value={targetUserId}
                  onChange={(e) => setTargetUserId(e.target.value)}
                >
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <button
              type="button"
              disabled={loading}
              className="ui-btn-dark w-full shrink-0 sm:w-auto"
              onClick={runEmployee}
            >
              {loading ? 'Working…' : 'Generate employee summary'}
            </button>
          </div>
        </div>
        {empOut && (
          <div className="animate-fade-in border-t border-slate-100 pt-6">
            <div className="mb-3 inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-slate-600">
              {flags.emp ? 'Model output' : 'Template / fallback'}
            </div>
            <pre className="max-h-96 overflow-auto whitespace-pre-wrap rounded-xl border border-slate-100 bg-slate-50/90 p-4 text-xs leading-relaxed text-slate-800 sm:p-6 sm:text-sm">
              {empOut}
            </pre>
            <div className="mt-4 print:hidden">
              <button
                type="button"
                className="ui-btn-primary w-full sm:w-auto"
                onClick={saveEmployeeSnapshot}
              >
                Save employee snapshot
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
