export type Role = 'director' | 'manager' | 'sales agent'

export type Branch = 'Maganjo' | 'Matugga'

export interface AuthUser {
  name: string
  userName: string
  role: string
  branch: string
  token: string
}

export interface StockItem {
  _id?: string
  id?: string
  produceName: string
  produceType?: string
  tonnage: number
  cost?: number
  sellingPrice: number
  branch: string
}

export interface CashSale {
  _id?: string
  id?: string
  produceName: string
  tonnage: number
  amountPaid: number
  buyerName: string
  salesAgent: string
  dateOfSale: string
  timePurchaseMade: string
  branch: string
  branch_id?: string
  createdAt?: string
}

export interface CreditSale {
  _id?: string
  id?: string
  buyerName: string
  nationalId: string
  location?: string
  contact: string
  produceName: string
  tonnage: number
  dispatchDate: string
  time: string
  amountDue: number
  dueDate: string
  salesAgent: string
  branch: string
  branch_id?: string
  createdAt?: string
}

export interface UserRecord {
  _id?: string
  id?: string
  name: string
  userName: string
  role: string
  branch?: string
  status?: string
  password?: string
}

export interface ProduceLookup {
  sellingPrice: number
  tonnage: number
  message?: string
}

export interface LoginPayload {
  userName: string
  password: string
}

export interface SalePayload {
  produceName: string
  tonnage: number
  amountPaid: number
  buyerName: string
  salesAgent: string
  dateOfSale: string
  timePurchaseMade: string
  branch: string
}

export interface CreditSalePayload {
  buyerName: string
  nationalId: string
  location: string
  contact: string
  produceName: string
  tonnage: number
  dispatchDate: string
  time: string
  amountDue: number
  dueDate: string
  salesAgent: string
  branch: string
}

export interface ProcurementPayload {
  produceName: string
  produceType: string
  date: string
  time: string
  tonnage: number
  cost: number
  sellingPrice: number
  dealerName: string
  contact: string
  branch: string
}

export interface UserPayload {
  name: string
  userName: string
  password?: string
  role: string
  branch?: string
  status: string
}
