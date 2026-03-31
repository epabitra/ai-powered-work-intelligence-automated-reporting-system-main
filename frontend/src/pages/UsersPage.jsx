import { useCallback, useEffect, useState } from 'react'
import client from '../api/client'
import PageHeader from '../components/PageHeader.jsx'
import PasswordField from '../components/PasswordField.jsx'

const empty = {
  name: '',
  email: '',
  role: 'EMPLOYEE',
  password: '',
}

export default function UsersPage() {
  const [rows, setRows] = useState([])
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [form, setForm] = useState(empty)
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const { data } = await client.get('/api/users', {
      params: { page, size: 15, sort: 'name' },
    })
    setRows(data.content || [])
    setTotalPages(data.totalPages ?? 0)
  }, [page])

  useEffect(() => {
    load().catch(() => setError('Failed to load users'))
  }, [load])

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setMsg('')
    try {
      await client.post('/api/users', {
        name: form.name,
        email: form.email,
        role: form.role,
        password: form.password,
      })
      setMsg('User created successfully')
      setForm(empty)
      await load()
    } catch (err) {
      setError(err.response?.data?.message || 'Create failed')
    }
  }

  return (
    <div className="ui-page">
      <PageHeader
        title="User management"
        description="Provision accounts and assign roles. Only administrators can access this area."
      />

      <section className="ui-card animate-fade-in-up">
        <h2 className="mb-8 text-xl font-semibold text-slate-900">Create user</h2>
        <form className="grid gap-6 md:grid-cols-2" onSubmit={submit}>
          <div>
            <label className="ui-label" htmlFor="uname">
              Full name
            </label>
            <input
              id="uname"
              type="text"
              autoComplete="name"
              className="ui-input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Full name"
              required
              aria-required="true"
            />
          </div>
          <div>
            <label className="ui-label" htmlFor="uemail">
              Email
            </label>
            <input
              id="uemail"
              type="email"
              autoComplete="email"
              className="ui-input"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="user@company.com"
              required
              aria-required="true"
            />
          </div>
          <div>
            <label className="ui-label" htmlFor="urole">
              Role
            </label>
            <select
              id="urole"
              className="ui-select"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              required
              aria-required="true"
            >
              <option value="EMPLOYEE">EMPLOYEE</option>
              <option value="MANAGER">MANAGER</option>
              <option value="ADMIN">ADMIN</option>
            </select>
          </div>
          <div>
            <label className="ui-label" htmlFor="upass">
              Temporary password
            </label>
            <PasswordField
              id="upass"
              autoComplete="new-password"
              minLength={8}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Minimum 8 characters"
              required
            />
          </div>
          <div className="md:col-span-2">
            <button type="submit" className="ui-btn-primary">
              Create user
            </button>
          </div>
        </form>
      </section>

      {msg && <div className="ui-alert-success">{msg}</div>}
      {error && <div className="ui-alert-error">{error}</div>}

      <div className="ui-table-wrap">
        <div className="-mx-px overflow-x-auto overscroll-x-contain">
          <table className="min-w-[520px] w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/95 text-xs font-bold uppercase tracking-wider text-slate-500">
                <th className="whitespace-nowrap px-3 py-3 sm:px-6 sm:py-4">Name</th>
                <th className="whitespace-nowrap px-3 py-3 sm:px-6 sm:py-4">Email</th>
                <th className="whitespace-nowrap px-3 py-3 sm:px-6 sm:py-4">Role</th>
                <th className="whitespace-nowrap px-3 py-3 sm:px-6 sm:py-4">Active</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((u) => (
                <tr key={u.id} className="transition-colors duration-150 hover:bg-brand-50/30">
                  <td className="px-3 py-3 font-semibold text-slate-900 sm:px-6 sm:py-4">{u.name}</td>
                  <td className="max-w-[10rem] truncate px-3 py-3 text-slate-600 sm:max-w-none sm:px-6 sm:py-4">
                    {u.email}
                  </td>
                  <td className="px-3 py-3 sm:px-6 sm:py-4">
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                      {u.role}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-slate-700 sm:px-6 sm:py-4">{u.active ? 'Yes' : 'No'}</td>
                </tr>
              ))}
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
