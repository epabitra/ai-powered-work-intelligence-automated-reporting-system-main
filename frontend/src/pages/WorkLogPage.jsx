import { useCallback, useEffect, useState } from 'react'
import client from '../api/client'
import { useAuth } from '../context/AuthContext.jsx'
import PageHeader from '../components/PageHeader.jsx'

const emptyForm = {
  taskName: '',
  description: '',
  hoursSpent: '1',
  status: 'DONE',
  logDate: new Date().toISOString().slice(0, 10),
}

export default function WorkLogPage() {
  const { user } = useAuth()
  const privileged = user?.role === 'ADMIN' || user?.role === 'MANAGER'
  const [rows, setRows] = useState([])
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [sort, setSort] = useState('logDate,desc')
  const [filterUserId, setFilterUserId] = useState('')
  const [users, setUsers] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setError('')
    const params = { page, size: 10, sort }
    if (privileged && filterUserId) params.userId = filterUserId
    const { data } = await client.get('/api/work-logs', { params })
    setRows(data.content || [])
    setTotalPages(data.totalPages ?? 0)
  }, [page, sort, filterUserId, privileged])

  useEffect(() => {
    load().catch(() => setError('Failed to load work logs'))
  }, [load])

  useEffect(() => {
    if (!privileged) return
    client
      .get('/api/users', { params: { page: 0, size: 200, sort: 'name' } })
      .then((r) => setUsers(r.data.content || []))
      .catch(() => {})
  }, [privileged])

  const onSort = (field) => {
    const [curField, curDir] = sort.split(',')
    const nextDir =
      curField === field && curDir === 'desc'
        ? 'asc'
        : curDir === 'asc' && curField === field
          ? 'desc'
          : 'desc'
    setSort(`${field},${nextDir}`)
    setPage(0)
  }

  const sortIndicator = (field) => {
    const [curField, curDir] = sort.split(',')
    if (curField !== field) return ''
    return curDir === 'asc' ? ' ↑' : ' ↓'
  }

  const submit = async (e) => {
    e.preventDefault()
    setMessage('')
    setError('')
    const payload = {
      taskName: form.taskName,
      description: form.description || null,
      hoursSpent: Number(form.hoursSpent),
      status: form.status,
      logDate: form.logDate,
    }
    try {
      if (editingId) {
        await client.put(`/api/work-logs/${editingId}`, payload)
        setMessage('Work log updated')
      } else {
        await client.post('/api/work-logs', payload)
        setMessage('Work log created')
      }
      setForm(emptyForm)
      setEditingId(null)
      await load()
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed')
    }
  }

  const startEdit = (row) => {
    setEditingId(row.id)
    setForm({
      taskName: row.taskName,
      description: row.description || '',
      hoursSpent: String(row.hoursSpent),
      status: row.status,
      logDate: row.logDate,
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const remove = async (id) => {
    if (!window.confirm('Soft-delete this work log?')) return
    try {
      await client.delete(`/api/work-logs/${id}`)
      setMessage('Work log removed')
      await load()
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed')
    }
  }

  return (
    <div className="ui-page">
      <PageHeader
        title="Work logs"
        description="Record tasks, time, and status for each day. Managers and admins can filter the list by employee."
      />

      <section
        className={`ui-card transition-shadow duration-300 ${editingId ? 'ring-2 ring-brand-400/40 shadow-glow' : ''}`}
      >
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-xl font-semibold text-slate-900">
            {editingId ? 'Edit work log' : 'New work log'}
          </h2>
          {editingId && (
            <span className="inline-flex w-fit items-center rounded-lg bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-800">
              Editing entry #{editingId}
            </span>
          )}
        </div>
        <form className="grid gap-6 md:grid-cols-2" onSubmit={submit}>
          <div className="md:col-span-2">
            <label className="ui-label" htmlFor="taskName">
              Task name
            </label>
            <input
              id="taskName"
              type="text"
              className="ui-input"
              value={form.taskName}
              onChange={(e) => setForm({ ...form, taskName: e.target.value })}
              placeholder="e.g. API integration, code review"
              required
              aria-required="true"
            />
          </div>
          <div className="md:col-span-2">
            <label className="ui-label" htmlFor="description">
              Description
            </label>
            <textarea
              id="description"
              className="ui-textarea"
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div>
            <label className="ui-label" htmlFor="hours">
              Hours
            </label>
            <input
              id="hours"
              type="number"
              step="any"
              min="0.01"
              inputMode="decimal"
              className="ui-input"
              value={form.hoursSpent}
              onChange={(e) => setForm({ ...form, hoursSpent: e.target.value })}
              placeholder="e.g. 2.5"
              required
              aria-required="true"
            />
            <p className="mt-2 text-xs text-slate-500">
              Use any positive value (e.g. 1, 5, 2.5, 0.25). Minimum 0.01 hours.
            </p>
          </div>
          <div>
            <label className="ui-label" htmlFor="status">
              Status
            </label>
            <select
              id="status"
              className="ui-select"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              required
              aria-required="true"
            >
              <option value="DONE">DONE</option>
              <option value="IN_PROGRESS">IN_PROGRESS</option>
              <option value="BLOCKED">BLOCKED</option>
            </select>
          </div>
          <div>
            <label className="ui-label" htmlFor="logDate">
              Log date
            </label>
            <input
              id="logDate"
              type="date"
              className="ui-input"
              value={form.logDate}
              onChange={(e) => setForm({ ...form, logDate: e.target.value })}
              required
              aria-required="true"
            />
          </div>
          <div className="flex flex-wrap items-end gap-3 md:col-span-2">
            <button type="submit" className="ui-btn-primary">
              {editingId ? 'Save changes' : 'Add work log'}
            </button>
            {editingId && (
              <button
                type="button"
                className="ui-btn-secondary"
                onClick={() => {
                  setEditingId(null)
                  setForm(emptyForm)
                }}
              >
                Cancel edit
              </button>
            )}
          </div>
        </form>
      </section>

      {privileged && (
        <div className="flex flex-wrap items-end gap-4 rounded-2xl border border-slate-200/80 bg-white/60 px-6 py-5 shadow-sm backdrop-blur-sm transition-shadow duration-200 hover:shadow-card">
          <div className="min-w-[200px] flex-1">
            <label className="ui-label">Filter by employee</label>
            <select
              className="ui-select"
              value={filterUserId}
              onChange={(e) => {
                setFilterUserId(e.target.value)
                setPage(0)
              }}
            >
              <option value="">All team members</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {message && <div className="ui-alert-success">{message}</div>}
      {error && <div className="ui-alert-error">{error}</div>}

      <div className="ui-table-wrap overflow-hidden">
        <div className="overflow-x-auto overscroll-x-contain">
          <table className="min-w-[640px] w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/95 text-xs font-bold uppercase tracking-wider text-slate-500">
                <th className="whitespace-nowrap px-3 py-3 sm:px-6 sm:py-4">
                  <button
                    type="button"
                    className="rounded-lg px-1 py-1 font-bold transition-colors hover:bg-white hover:text-slate-800 sm:px-2"
                    onClick={() => onSort('logDate')}
                  >
                    Date{sortIndicator('logDate')}
                  </button>
                </th>
                {privileged && (
                  <th className="whitespace-nowrap px-3 py-3 sm:px-6 sm:py-4">Employee</th>
                )}
                <th className="min-w-[8rem] px-3 py-3 sm:px-6 sm:py-4">
                  <button
                    type="button"
                    className="rounded-lg px-1 py-1 font-bold transition-colors hover:bg-white hover:text-slate-800 sm:px-2"
                    onClick={() => onSort('taskName')}
                  >
                    Task{sortIndicator('taskName')}
                  </button>
                </th>
                <th className="whitespace-nowrap px-3 py-3 sm:px-6 sm:py-4">Hours</th>
                <th className="whitespace-nowrap px-3 py-3 sm:px-6 sm:py-4">Status</th>
                <th className="whitespace-nowrap px-3 py-3 text-right sm:px-6 sm:py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r, i) => (
                <tr
                  key={r.id}
                  className="transition-colors duration-150 hover:bg-brand-50/40"
                  style={{ animationDelay: `${i * 35}ms` }}
                >
                  <td className="whitespace-nowrap px-3 py-3 text-slate-600 sm:px-6 sm:py-4">
                    {r.logDate}
                  </td>
                  {privileged && (
                    <td className="max-w-[7rem] truncate px-3 py-3 font-medium text-slate-800 sm:max-w-none sm:px-6 sm:py-4">
                      {r.userName}
                    </td>
                  )}
                  <td className="px-3 py-3 font-semibold text-slate-900 sm:px-6 sm:py-4">{r.taskName}</td>
                  <td className="whitespace-nowrap px-3 py-3 tabular-nums text-slate-700 sm:px-6 sm:py-4">
                    {r.hoursSpent}
                  </td>
                  <td className="px-3 py-3 sm:px-6 sm:py-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-[0.65rem] font-bold tracking-wide sm:px-3 sm:text-xs ${
                        r.status === 'DONE'
                          ? 'bg-emerald-100 text-emerald-800'
                          : r.status === 'BLOCKED'
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-sky-100 text-sky-900'
                      }`}
                    >
                      {r.status}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-right sm:px-6 sm:py-4">
                    <div className="flex flex-col items-end gap-1 sm:flex-row sm:justify-end sm:gap-0">
                      <button type="button" className="ui-btn-ghost" onClick={() => startEdit(r)}>
                        Edit
                      </button>
                      <button type="button" className="ui-btn-danger sm:ml-2" onClick={() => remove(r.id)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td
                    colSpan={privileged ? 6 : 5}
                    className="px-4 py-12 text-center text-sm text-slate-500 sm:px-6 sm:py-16"
                  >
                    No work logs match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="ui-pagination">
          <span className="font-medium text-slate-700">
            Page <span className="tabular-nums">{page + 1}</span> of{' '}
            <span className="tabular-nums">{Math.max(totalPages, 1)}</span>
          </span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={page <= 0}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition-all duration-200 hover:bg-slate-50 disabled:pointer-events-none disabled:opacity-35"
              onClick={() => setPage((p) => Math.max(0, p - 1))}
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages - 1}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition-all duration-200 hover:bg-slate-50 disabled:pointer-events-none disabled:opacity-35"
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
