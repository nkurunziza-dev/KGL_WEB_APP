import { apiClient, unwrap } from './client'
import type {
  CashSale,
  CreditSale,
  CreditSalePayload,
  LoginPayload,
  ProcurementPayload,
  ProduceLookup,
  SalePayload,
  StockItem,
  UserPayload,
  UserRecord,
} from '@/types'

export async function loginRequest(payload: LoginPayload): Promise<string> {
  const response = await apiClient.post('/api/auth/login', payload)
  const body = response.data as { token?: string; data?: { token?: string } }
  const token = body.token ?? body.data?.token
  if (!token) throw new Error('Invalid credentials')
  return token
}

export function fetchStocks(): Promise<StockItem[]> {
  return unwrap<StockItem[]>(apiClient.get(`/api/stocks?t=${Date.now()}`))
}

export function fetchCashProduce(branch: string, produceName: string): Promise<ProduceLookup> {
  const cleanBranch = branch.trim()
  const cleanName = produceName.trim().toLowerCase()
  return unwrap<ProduceLookup>(apiClient.get(`/api/stocks/${cleanBranch}/${cleanName}`))
}

export function fetchCreditProduce(branch: string, produceName: string): Promise<ProduceLookup> {
  return unwrap<ProduceLookup>(apiClient.get(`/api/stocks/${branch}/${produceName}`))
}

export function fetchSales(): Promise<CashSale[]> {
  return unwrap<CashSale[]>(apiClient.get('/api/sales'))
}

export function fetchCreditSales(): Promise<CreditSale[]> {
  return unwrap<CreditSale[]>(apiClient.get('/api/credit-sales'))
}

export function createSale(payload: SalePayload): Promise<unknown> {
  return unwrap<unknown>(apiClient.post('/api/sales', payload))
}

export function createCreditSale(payload: CreditSalePayload): Promise<unknown> {
  return unwrap<unknown>(apiClient.post('/api/credit-sales', payload))
}

export function createProcurement(payload: ProcurementPayload): Promise<unknown> {
  return unwrap<unknown>(apiClient.post('/api/procurements', payload))
}

export function fetchUsers(): Promise<UserRecord[]> {
  return unwrap<UserRecord[]>(apiClient.get('/api/users'))
}

export function fetchUser(id: string): Promise<UserRecord> {
  return unwrap<UserRecord>(apiClient.get(`/api/users/${id}`))
}

export function createUser(payload: UserPayload): Promise<unknown> {
  return unwrap<unknown>(apiClient.post('/api/users', payload))
}

export function updateUser(id: string, payload: Omit<UserPayload, 'password'>): Promise<unknown> {
  return unwrap<unknown>(apiClient.patch(`/api/users/${id}`, payload))
}

export function deleteUser(id: string): Promise<unknown> {
  return unwrap<unknown>(apiClient.delete(`/api/users/${id}`))
}
