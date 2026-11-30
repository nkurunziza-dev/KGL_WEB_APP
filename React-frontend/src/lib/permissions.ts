import type { Role } from '@/types'

export const BRANCHES = ['Maganjo', 'Matugga'] as const

export const PRODUCE_TYPES = ['Beans', 'Maize', 'G-nuts', 'Cow Peas', 'Millet'] as const

export const ROUTE_RULES: Record<Role, string[]> = {
  director: [
    '/dashboard/director',
    '/dashboard/total-sales',
    '/dashboard/stock-summary',
    '/dashboard/user',
  ],
  manager: [
    '/dashboard/roleDashboard',
    '/dashboard/stock-branch',
    '/dashboard/produce',
    '/dashboard/sales',
    '/dashboard/credit-sales',
    '/dashboard/sales-branch',
    '/dashboard/credit-branch',
    '/dashboard/user',
  ],
  'sales agent': [
    '/dashboard/roleDashboard',
    '/dashboard/stock-branch',
    '/dashboard/sales',
    '/dashboard/credit-sales',
    '/dashboard/sales-branch',
    '/dashboard/credit-branch',
  ],
}

export const ROLE_HOME: Record<Role, string> = {
  director: '/dashboard/director',
  manager: '/dashboard/roleDashboard',
  'sales agent': '/dashboard/roleDashboard',
}

export type NavIcon =
  | 'dashboard'
  | 'sales'
  | 'stock'
  | 'procurement'
  | 'credit'
  | 'history'
  | 'creditHistory'
  | 'users'

export interface NavItem {
  label: string
  path: string
  roles: Role[]
  icon: NavIcon
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', path: '/dashboard/director', roles: ['director'], icon: 'dashboard' },
  { label: 'Dashboard', path: '/dashboard/roleDashboard', roles: ['manager', 'sales agent'], icon: 'dashboard' },
  { label: 'Total Sales', path: '/dashboard/total-sales', roles: ['director'], icon: 'sales' },
  { label: 'Stock Summary', path: '/dashboard/stock-summary', roles: ['director'], icon: 'stock' },
  { label: 'Stock Overview', path: '/dashboard/stock-branch', roles: ['manager', 'sales agent'], icon: 'stock' },
  { label: 'Record Produce', path: '/dashboard/produce', roles: ['manager'], icon: 'procurement' },
  { label: 'Record Sales', path: '/dashboard/sales', roles: ['manager', 'sales agent'], icon: 'sales' },
  { label: 'Record Credits', path: '/dashboard/credit-sales', roles: ['manager', 'sales agent'], icon: 'credit' },
  { label: 'Sales History', path: '/dashboard/sales-branch', roles: ['manager', 'sales agent'], icon: 'history' },
  { label: 'Credits History', path: '/dashboard/credit-branch', roles: ['manager', 'sales agent'], icon: 'creditHistory' },
  { label: 'Users', path: '/dashboard/user', roles: ['director', 'manager'], icon: 'users' },
]

export function normalizeRole(role: string | undefined | null): Role | null {
  const value = role?.toLowerCase().trim()
  if (value === 'director' || value === 'manager' || value === 'sales agent') return value
  return null
}

export function canAccess(role: string | undefined | null, pathname: string): boolean {
  const normalized = normalizeRole(role)
  if (!normalized) return false
  return ROUTE_RULES[normalized].includes(pathname)
}

export function homePathFor(role: string | undefined | null): string {
  const normalized = normalizeRole(role)
  return normalized ? ROLE_HOME[normalized] : '/login'
}
