import axios from 'axios'

const TOKEN_KEY = 'workintel_token'
const USER_KEY = 'workintel_user'

const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  headers: { 'Content-Type': 'application/json' },
})

export function setAuthToken(token) {
  if (token) {
    client.defaults.headers.common.Authorization = `Bearer ${token}`
  } else {
    delete client.defaults.headers.common.Authorization
  }
}

/** Align axios defaults before any React effect runs (e.g. hard refresh on /app/dashboard). */
if (typeof localStorage !== 'undefined') {
  const persisted = localStorage.getItem(TOKEN_KEY)
  if (persisted) {
    setAuthToken(persisted)
  }
}

/**
 * - Public auth: never send Authorization (avoids stale JWT on login/register).
 * - All other requests: read JWT from localStorage on every request so a full page refresh still
 *   sends the Bearer token before React's useEffect can run setAuthToken (fixes 403 on F5).
 */
client.interceptors.request.use((config) => {
  const url = config.url || ''
  const isPublicAuth =
    url.includes('/api/auth/login') || url.includes('/api/auth/register')
  if (!config.headers) {
    config.headers = {}
  }
  if (isPublicAuth) {
    if (typeof config.headers.delete === 'function') {
      config.headers.delete('Authorization')
    } else {
      delete config.headers.Authorization
    }
    return config
  }
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  } else if (typeof config.headers.delete === 'function') {
    config.headers.delete('Authorization')
  } else {
    delete config.headers.Authorization
  }
  return config
})

client.interceptors.response.use(
  (r) => r,
  (err) => {
    const url = err.config?.url || ''
    const onPublicAuthPage =
      window.location.pathname.startsWith('/login') ||
      window.location.pathname.startsWith('/signup')
    if (
      err.response?.status === 401 &&
      !url.includes('/api/auth/login') &&
      !url.includes('/api/auth/register')
    ) {
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(USER_KEY)
      delete client.defaults.headers.common.Authorization
      if (!onPublicAuthPage) {
        window.location.assign('/login')
      }
    }
    return Promise.reject(err)
  },
)

export { TOKEN_KEY, USER_KEY }
export default client
