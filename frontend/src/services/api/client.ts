/**
 * Central API client for Shelter PR backend.
 * Base URL: /api/v1 (e.g. http://localhost:8000/api/v1)
 */
import axios, { AxiosError } from 'axios'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'
export const API_V1 = `${BASE_URL}/api/v1`

function getAuthToken(): string | null {
  return localStorage.getItem('authToken')
}

export const apiClient = axios.create({
  baseURL: API_V1,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 60000,
})

apiClient.interceptors.request.use((config) => {
  const token = getAuthToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const status = error.response?.status
    if (status === 401) {
      localStorage.removeItem('authToken')
      localStorage.removeItem('refreshToken')
      localStorage.removeItem('user')
      if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
        window.location.href = '/'
      }
    }
    return Promise.reject(error)
  }
)

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const msg = error.response?.data?.detail
    if (typeof msg === 'string') return msg
    if (Array.isArray(msg)) return msg.map((m: { msg?: string }) => m.msg || '').join(', ')
    if (msg?.message) return msg.message
  }
  return error instanceof Error ? error.message : 'Something went wrong'
}
