import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Card } from '@/components/ui/Card'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { ErrorState } from '@/components/ui/Loading'
import { PageHeader } from '@/components/ui/PageHeader'
import { Pagination } from '@/components/ui/Pagination'
import { CreditStatus } from '@/components/ui/Status'
import { fetchCreditSales, fetchSales } from '@/lib/api'
import { formatDate, formatMoney, formatNumber } from '@/lib/format'
import type { CashSale, CreditSale } from '@/types'

const PAGE_SIZE = 5

function usePagination(totalItems: number) {
  const [page, setPage] = useState(1)
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE))
  return { page: Math.min(page, totalPages), totalPages, setPage }
}

const salesColumns: Column<CashSale>[] = [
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

const creditColumns: Column<CreditSale>[] = [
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

export function TotalSalesPage() {
  const salesQuery = useQuery({ queryKey: ['sales'], queryFn: fetchSales })
  const creditQuery = useQuery({ queryKey: ['credit-sales'], queryFn: fetchCreditSales })

  const sales = salesQuery.data ?? []
  const creditSales = creditQuery.data ?? []

  const maganjoSales = sales.filter((sale) => sale.branch === 'Maganjo')
  const matuggaSales = sales.filter((sale) => sale.branch === 'Matugga')
  const maganjoCredit = creditSales.filter((sale) => sale.branch === 'Maganjo')
  const matuggaCredit = creditSales.filter((sale) => sale.branch === 'Matugga')

  const maganjoSalesPage = usePagination(maganjoSales.length)
  const matuggaSalesPage = usePagination(matuggaSales.length)
  const maganjoCreditPage = usePagination(maganjoCredit.length)
  const matuggaCreditPage = usePagination(matuggaCredit.length)

  const retry = () => {
    void salesQuery.refetch()
    void creditQuery.refetch()
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Total Sales" subtitle="Branch-wise cash and credit sales report" />
      {(salesQuery.isError || creditQuery.isError) && (
        <ErrorState message="Failed to load total sales." onRetry={retry} />
      )}
      <div className="grid gap-6 xl:grid-cols-2">
        <Card title="Maganjo Sales" bodyClassName="p-4 sm:p-5">
          <DataTable
            columns={salesColumns}
            rows={maganjoSales.slice(
              (maganjoSalesPage.page - 1) * PAGE_SIZE,
              maganjoSalesPage.page * PAGE_SIZE,
            )}
            keyOf={(sale) => sale._id ?? sale.id ?? `${sale.dateOfSale}-${sale.buyerName}`}
            isLoading={salesQuery.isLoading}
            emptyMessage="No sales found for Maganjo."
          />
          <Pagination
            page={maganjoSalesPage.page}
            totalPages={maganjoSalesPage.totalPages}
            onChange={maganjoSalesPage.setPage}
          />
        </Card>
        <Card title="Matugga Sales" bodyClassName="p-4 sm:p-5">
          <DataTable
            columns={salesColumns}
            rows={matuggaSales.slice(
              (matuggaSalesPage.page - 1) * PAGE_SIZE,
              matuggaSalesPage.page * PAGE_SIZE,
            )}
            keyOf={(sale) => sale._id ?? sale.id ?? `${sale.dateOfSale}-${sale.buyerName}`}
            isLoading={salesQuery.isLoading}
            emptyMessage="No sales found for Matugga."
          />
          <Pagination
            page={matuggaSalesPage.page}
            totalPages={matuggaSalesPage.totalPages}
            onChange={matuggaSalesPage.setPage}
          />
        </Card>
        <Card title="Maganjo Credit Sales" bodyClassName="p-4 sm:p-5">
          <DataTable
            columns={creditColumns}
            rows={maganjoCredit.slice(
              (maganjoCreditPage.page - 1) * PAGE_SIZE,
              maganjoCreditPage.page * PAGE_SIZE,
            )}
            keyOf={(sale) => sale._id ?? sale.id ?? `${sale.dispatchDate}-${sale.buyerName}`}
            isLoading={creditQuery.isLoading}
            emptyMessage="No credit sales found for Maganjo."
          />
          <Pagination
            page={maganjoCreditPage.page}
            totalPages={maganjoCreditPage.totalPages}
            onChange={maganjoCreditPage.setPage}
          />
        </Card>
        <Card title="Matugga Credit Sales" bodyClassName="p-4 sm:p-5">
          <DataTable
            columns={creditColumns}
            rows={matuggaCredit.slice(
              (matuggaCreditPage.page - 1) * PAGE_SIZE,
              matuggaCreditPage.page * PAGE_SIZE,
            )}
            keyOf={(sale) => sale._id ?? sale.id ?? `${sale.dispatchDate}-${sale.buyerName}`}
            isLoading={creditQuery.isLoading}
            emptyMessage="No credit sales found for Matugga."
          />
          <Pagination
            page={matuggaCreditPage.page}
            totalPages={matuggaCreditPage.totalPages}
            onChange={matuggaCreditPage.setPage}
          />
        </Card>
      </div>
    </div>
  )
}
