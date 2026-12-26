import axios from 'axios'

export const resolveApiBaseUrl = (rawUrl) => {
  let value = typeof rawUrl === 'string' ? rawUrl.trim() : ''
  value = value.replace(/^(?:VITE_API_URL|API_URL)\s*=\s*/i, '').trim()
  if (!value) return '/api'

  const cleaned = value.replace(/\/+$/, '')
  if (!cleaned) return '/api'

  if (!cleaned.startsWith('/') && !/^https?:\/\//i.test(cleaned)) {
    return '/api'
  }

  return cleaned.endsWith('/api') ? cleaned : `${cleaned}/api`
}

const api = axios.create({
  baseURL: resolveApiBaseUrl(import.meta.env?.VITE_API_URL),
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 45000
})

api.interceptors.request.use(config => {
  const token = sessionStorage.getItem('accessToken')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401 && error.config?.url !== '/auth/login') {
      sessionStorage.removeItem('accessToken')
      window.dispatchEvent(new Event('auth:expired'))
    }

    const message =
      error.response?.data?.message ||
      error.message ||
      'Something went wrong'

    return Promise.reject(new Error(message))
  }
)

export default api
