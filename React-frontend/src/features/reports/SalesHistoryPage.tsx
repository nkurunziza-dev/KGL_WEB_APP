import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Card } from '@/components/ui/Card'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { ErrorState } from '@/components/ui/Loading'
import { PageHeader } from '@/components/ui/PageHeader'
import { Pagination } from '@/components/ui/Pagination'
import { fetchSales } from '@/lib/api'
import { formatDate, formatMoney, formatNumber } from '@/lib/format'
import { useAuthStore } from '@/stores/authStore'
import type { CashSale } from '@/types'

const PAGE_SIZE = 5

function usePagination(totalItems: number) {
  const [page, setPage] = useState(1)
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE))
  return { page: Math.min(page, totalPages), totalPages, setPage }
}

const columns: Column<CashSale>[] = [
  {
    key: 'date',
    header: 'Date',
    render: (sale) => formatDate(sale.dateOfSale),
  },
  {
    key: 'time',
    header: 'Time',
    render: (sale) => sale.timePurchaseMade || '—',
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
    key: 'amountPaid',
    header: 'Amount Paid',
    render: (sale) => formatMoney(sale.amountPaid),
  },
  {
    key: 'buyer',
    header: 'Buyer',
    render: (sale) => sale.buyerName,
  },
  {
    key: 'salesAgent',
    header: 'Sales Agent',
    render: (sale) => sale.salesAgent,
  },
]

export function SalesHistoryPage() {
  const branch = useAuthStore((state) => state.user?.branch ?? '')
  const salesQuery = useQuery({ queryKey: ['sales'], queryFn: fetchSales })

  const branchSales = (salesQuery.data ?? []).filter((sale) => sale.branch === branch)
  const pagination = usePagination(branchSales.length)
  const rows = branchSales.slice(
    (pagination.page - 1) * PAGE_SIZE,
    pagination.page * PAGE_SIZE,
  )

  return (
    <div className="space-y-6">
      <PageHeader title="Sales History" subtitle={`Cash sales recorded for ${branch || 'your branch'}`} />
      {salesQuery.isError ? (
        <ErrorState
          message="Failed to load sales history."
          onRetry={() => void salesQuery.refetch()}
        />
      ) : (
        <Card title="Sales Records" bodyClassName="p-4 sm:p-5">
          <DataTable
            columns={columns}
            rows={rows}
            keyOf={(sale) => sale._id ?? sale.id ?? `${sale.dateOfSale}-${sale.buyerName}`}
            isLoading={salesQuery.isLoading}
            emptyMessage={`No sales found for ${branch}.`}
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
