import axios, { type AxiosResponse } from 'axios'
import { useAuthStore } from '@/stores/authStore'

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().user?.token
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    const response = (error as { response?: { data?: { reason?: string } } }).response
    if (response?.data?.reason === 'jwt expired') {
      useAuthStore.getState().invalidate()
    }
    return Promise.reject(error)
  },
)

export async function unwrap<T>(request: Promise<AxiosResponse<unknown>>): Promise<T> {
  const response = await request
  const body = response.data as { data?: T }
  return (body?.data ?? response.data) as T
}

export function errorMessage(error: unknown, fallback: string): string {
  const candidate = error as {
    response?: { data?: { message?: string; reason?: string } }
    message?: string
  }
  return (
    candidate.response?.data?.message ??
    candidate.response?.data?.reason ??
    candidate.message ??
    fallback
  )
}
