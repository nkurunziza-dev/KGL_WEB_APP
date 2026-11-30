export function toNumber(value: unknown): number {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

export function formatNumber(value: unknown): string {
  return toNumber(value).toLocaleString()
}

export function formatMoney(value: unknown): string {
  return `UGX ${formatNumber(value)}`
}

export function formatDate(value: unknown): string {
  if (!value) return '—'
  const date = new Date(String(value))
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString()
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10)
}

export function nowTime(): string {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
}

export function getStockStatus(tonnage: unknown): {
  label: string
  tone: 'danger' | 'warning' | 'success'
} {
  const weight = toNumber(tonnage)
  if (weight <= 0) return { label: 'Out of Stock', tone: 'danger' }
  if (weight < 1000) return { label: 'Low Stock', tone: 'warning' }
  return { label: 'Available', tone: 'success' }
}

export function getCreditStatus(amountDue: unknown): {
  label: string
  tone: 'warning' | 'danger' | 'dark'
} {
  const amount = toNumber(amountDue)
  if (amount <= 100000) return { label: 'Average', tone: 'warning' }
  if (amount <= 1000000) return { label: 'High', tone: 'warning' }
  if (amount < 2000000) return { label: 'Very High', tone: 'danger' }
  return { label: 'Critical', tone: 'dark' }
}
