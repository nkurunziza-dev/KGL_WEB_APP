import { Badge } from './Badge'
import { getCreditStatus, getStockStatus } from '@/lib/format'

export function StockStatus({ tonnage }: { tonnage: unknown }) {
  const status = getStockStatus(tonnage)
  return <Badge tone={status.tone}>{status.label}</Badge>
}

export function CreditStatus({ amountDue }: { amountDue: unknown }) {
  const status = getCreditStatus(amountDue)
  return <Badge tone={status.tone}>{status.label}</Badge>
}
