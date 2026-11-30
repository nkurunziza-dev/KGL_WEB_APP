import { useQuery } from '@tanstack/react-query'
import { Card } from '@/components/ui/Card'
import type { Column } from '@/components/ui/DataTable'
import { DataTable } from '@/components/ui/DataTable'
import { ErrorState, PageLoading } from '@/components/ui/Loading'
import { PageHeader } from '@/components/ui/PageHeader'
import { StockStatus } from '@/components/ui/Status'
import { fetchStocks } from '@/lib/api'
import { formatMoney, formatNumber } from '@/lib/format'
import { BRANCHES, normalizeRole } from '@/lib/permissions'
import { useAuthStore } from '@/stores/authStore'
import type { StockItem } from '@/types'

const columns: Column<StockItem>[] = [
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

export function StockSummaryPage() {
  const role = useAuthStore((state) => state.user?.role)
  const query = useQuery({ queryKey: ['stocks'], queryFn: fetchStocks })

  if (normalizeRole(role) !== 'director') {
    return <ErrorState message="Director access required." />
  }

  if (query.isPending) return <PageLoading />

  if (query.error) {
    return (
      <ErrorState
        message={query.error instanceof Error ? query.error.message : 'Unable to load stock summary.'}
        onRetry={() => {
          void query.refetch()
        }}
      />
    )
  }

  const stocks = query.data ?? []

  return (
    <div className="space-y-6">
      <PageHeader title="Stock Summary" subtitle="Stock levels across both branches." />

      <div className="grid gap-6 xl:grid-cols-2">
        {BRANCHES.map((branch) => {
          const rows = stocks.filter((stock) => stock.branch === branch)

          return (
            <Card
              key={branch}
              title={branch}
              description={`${rows.length} produce records`}
              bodyClassName="p-0"
            >
              <DataTable
                columns={columns}
                rows={rows}
                keyOf={(row) =>
                  row._id ?? row.id ?? `${row.branch}-${row.produceName}`
                }
                emptyMessage={`No stock records for ${branch}.`}
              />
            </Card>
          )
        })}
      </div>
    </div>
  )
}
