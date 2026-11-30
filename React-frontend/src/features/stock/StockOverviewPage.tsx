import { useQuery } from '@tanstack/react-query'
import { Card } from '@/components/ui/Card'
import type { Column } from '@/components/ui/DataTable'
import { DataTable } from '@/components/ui/DataTable'
import { ErrorState, PageLoading } from '@/components/ui/Loading'
import { PageHeader } from '@/components/ui/PageHeader'
import { StockStatus } from '@/components/ui/Status'
import { fetchStocks } from '@/lib/api'
import { formatMoney, formatNumber } from '@/lib/format'
import { normalizeRole } from '@/lib/permissions'
import { useAuthStore } from '@/stores/authStore'
import type { StockItem } from '@/types'

const maganjoColumns: Column<StockItem>[] = [
  {
    key: 'produceName',
    header: 'Produce',
    render: (row) => <span className="font-semibold text-slate-900">{row.produceName}</span>,
  },
  {
    key: 'tonnage',
    header: 'Tonnage',
    render: (row) => formatNumber(row.tonnage),
  },
  {
    key: 'sellingPrice',
    header: 'Price',
    render: (row) => formatMoney(row.sellingPrice),
  },
  {
    key: 'status',
    header: 'Status',
    render: (row) => <StockStatus tonnage={row.tonnage} />,
  },
]

const matuggaColumns: Column<StockItem>[] = [
  {
    key: 'produceName',
    header: 'Produce',
    render: (row) => <span className="font-semibold text-slate-900">{row.produceName}</span>,
  },
  {
    key: 'produceType',
    header: 'Type',
    render: (row) => row.produceType ?? '—',
  },
  {
    key: 'tonnage',
    header: 'Tonnage',
    render: (row) => formatNumber(row.tonnage),
  },
  {
    key: 'cost',
    header: 'Cost',
    render: (row) => formatMoney(row.cost ?? 0),
  },
  {
    key: 'sellingPrice',
    header: 'Price',
    render: (row) => formatMoney(row.sellingPrice),
  },
  {
    key: 'status',
    header: 'Status',
    render: (row) => <StockStatus tonnage={row.tonnage} />,
  },
]

export function StockOverviewPage() {
  const role = useAuthStore((state) => state.user?.role)
  const branch = useAuthStore((state) => state.user?.branch ?? '')
  const query = useQuery({ queryKey: ['stocks'], queryFn: fetchStocks })

  const userRole = normalizeRole(role)
  if (userRole === null || userRole === 'director') {
    return <ErrorState message="Branch access required." />
  }

  if (query.isPending) return <PageLoading />

  if (query.error) {
    return (
      <ErrorState
        message={query.error instanceof Error ? query.error.message : 'Unable to load stock overview.'}
        onRetry={() => {
          void query.refetch()
        }}
      />
    )
  }

  const rows = (query.data ?? []).filter((stock) => stock.branch === branch)
  const columns = branch === 'Matugga' ? matuggaColumns : maganjoColumns

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${branch} Stock Overview`}
        subtitle="Current produce available at your branch."
      />

      <Card title={`${branch} Stock`} description={`${rows.length} produce records`} bodyClassName="p-0">
        <DataTable
          columns={columns}
          rows={rows}
          keyOf={(row) => row._id ?? row.id ?? `${row.branch}-${row.produceName}`}
          emptyMessage={`No stock records found for ${branch}.`}
        />
      </Card>
    </div>
  )
}
