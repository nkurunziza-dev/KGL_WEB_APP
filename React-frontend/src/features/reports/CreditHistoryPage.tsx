import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Card } from '@/components/ui/Card'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { ErrorState } from '@/components/ui/Loading'
import { PageHeader } from '@/components/ui/PageHeader'
import { Pagination } from '@/components/ui/Pagination'
import { CreditStatus } from '@/components/ui/Status'
import { fetchCreditSales } from '@/lib/api'
import { formatDate, formatMoney, formatNumber } from '@/lib/format'
import { useAuthStore } from '@/stores/authStore'
import type { CreditSale } from '@/types'

const PAGE_SIZE = 5

function usePagination(totalItems: number) {
  const [page, setPage] = useState(1)
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE))
  return { page: Math.min(page, totalPages), totalPages, setPage }
}

const columns: Column<CreditSale>[] = [
  {
    key: 'buyer',
    header: 'Buyer',
    render: (sale) => sale.buyerName,
  },
  {
    key: 'nationalId',
    header: 'National ID',
    render: (sale) => sale.nationalId,
  },
  {
    key: 'contact',
    header: 'Contact',
    render: (sale) => sale.contact,
  },
  {
    key: 'dispatchDate',
    header: 'Dispatch Date',
    render: (sale) => formatDate(sale.dispatchDate),
  },
  {
    key: 'produce',
    header: 'Produce',
    render: (sale) => sale.produceName,
  },
  {
    key: 'tonnage',
    header: 'Tonnage',
    render: (sale) => formatNumber(sale.tonnage),
  },
  {
    key: 'amountDue',
    header: 'Amount Due',
    render: (sale) => formatMoney(sale.amountDue),
  },
  {
    key: 'dueDate',
    header: 'Due Date',
    render: (sale) => formatDate(sale.dueDate),
  },
  {
    key: 'status',
    header: 'Status',
    render: (sale) => <CreditStatus amountDue={sale.amountDue} />,
  },
]

export function CreditHistoryPage() {
  const branch = useAuthStore((state) => state.user?.branch ?? '')
  const creditQuery = useQuery({ queryKey: ['credit-sales'], queryFn: fetchCreditSales })

  const branchSales = (creditQuery.data ?? []).filter((sale) => sale.branch === branch)
  const pagination = usePagination(branchSales.length)
  const rows = branchSales.slice(
    (pagination.page - 1) * PAGE_SIZE,
    pagination.page * PAGE_SIZE,
  )

  return (
    <div className="space-y-6">
      <PageHeader title="Credit History" subtitle={`Credit sales recorded for ${branch || 'your branch'}`} />
      {creditQuery.isError ? (
        <ErrorState
          message="Failed to load credit sales history."
          onRetry={() => void creditQuery.refetch()}
        />
      ) : (
        <Card title="Credit Sales Records" bodyClassName="p-4 sm:p-5">
          <DataTable
            columns={columns}
            rows={rows}
            keyOf={(sale) => sale._id ?? sale.id ?? `${sale.dispatchDate}-${sale.buyerName}`}
            isLoading={creditQuery.isLoading}
            emptyMessage={`No credit sales found for ${branch}.`}
          />
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            onChange={pagination.setPage}
          />
        </Card>
      )}
    </div>
  )
}
