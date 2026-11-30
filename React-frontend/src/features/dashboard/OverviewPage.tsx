import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { CreditCard, DollarSign, Scale } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Card } from '@/components/ui/Card'
import type { Column } from '@/components/ui/DataTable'
import { DataTable } from '@/components/ui/DataTable'
import { ErrorState, PageLoading } from '@/components/ui/Loading'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatCard } from '@/components/ui/StatCard'
import { fetchCreditSales, fetchSales, fetchStocks } from '@/lib/api'
import { formatDate, formatMoney, formatNumber, toNumber } from '@/lib/format'
import { useAuthStore } from '@/stores/authStore'
import type { CashSale } from '@/types'

interface OverviewPageProps {
  isGlobal?: boolean
}

export function OverviewPage({ isGlobal = false }: OverviewPageProps) {
  const branch = useAuthStore((state) => state.user?.branch ?? '')
  const stocksQuery = useQuery({ queryKey: ['stocks'], queryFn: fetchStocks })
  const salesQuery = useQuery({ queryKey: ['sales'], queryFn: fetchSales })
  const creditsQuery = useQuery({ queryKey: ['credit-sales'], queryFn: fetchCreditSales })

  const isPending = stocksQuery.isPending || salesQuery.isPending || creditsQuery.isPending
  const queryError = stocksQuery.error ?? salesQuery.error ?? creditsQuery.error
  const retry = () => {
    void Promise.all([stocksQuery.refetch(), salesQuery.refetch(), creditsQuery.refetch()])
  }

  const { stocks, sales, credits } = useMemo(() => {
    const allStocks = stocksQuery.data ?? []
    const allSales = salesQuery.data ?? []
    const allCredits = creditsQuery.data ?? []

    if (isGlobal) {
      return { stocks: allStocks, sales: allSales, credits: allCredits }
    }

    return {
      stocks: allStocks.filter((item) => item.branch === branch),
      sales: allSales.filter((item) => item.branch === branch),
      credits: allCredits.filter((item) => item.branch === branch),
    }
  }, [branch, isGlobal, stocksQuery.data, salesQuery.data, creditsQuery.data])

  const totalRevenue = useMemo(
    () => sales.reduce((sum, sale) => sum + toNumber(sale.amountPaid), 0),
    [sales],
  )
  const totalStockWeight = useMemo(
    () => stocks.reduce((sum, stock) => sum + toNumber(stock.tonnage), 0),
    [stocks],
  )
  const outstandingCredit = useMemo(
    () => credits.reduce((sum, credit) => sum + toNumber(credit.amountDue), 0),
    [credits],
  )

  const salesTrend = useMemo(
    () =>
      sales.slice(-7).map((sale) => ({
        label: formatDate(sale.createdAt ?? sale.dateOfSale),
        amount: toNumber(sale.amountPaid),
      })),
    [sales],
  )

  const stockDistribution = useMemo(() => {
    const totals = new Map<string, number>()
    stocks.forEach((stock) => {
      const name = stock.produceName || 'Unknown'
      totals.set(name, (totals.get(name) ?? 0) + toNumber(stock.tonnage))
    })
    return Array.from(totals, ([name, tonnage]) => ({ name, tonnage }))
  }, [stocks])

  const recentTransactions = useMemo(() => sales.slice(-5).reverse(), [sales])

  const columns = useMemo<Column<CashSale>[]>(() => {
    const result: Column<CashSale>[] = [
      {
        key: 'produceName',
        header: 'Produce',
        render: (row) => <span className="font-semibold text-slate-900">{row.produceName}</span>,
      },
      {
        key: 'buyerName',
        header: 'Buyer',
        render: (row) => row.buyerName,
      },
      {
        key: 'amountPaid',
        header: 'Amount',
        render: (row) => formatMoney(row.amountPaid),
      },
      {
        key: 'date',
        header: 'Date',
        render: (row) => formatDate(row.createdAt ?? row.dateOfSale),
      },
    ]

    if (isGlobal) {
      result.push({
        key: 'branch',
        header: 'Branch',
        render: (row) => row.branch,
      })
    }

    return result
  }, [isGlobal])

  if (isPending) return <PageLoading />

  if (queryError) {
    return (
      <ErrorState
        message={queryError instanceof Error ? queryError.message : 'Unable to load dashboard data.'}
        onRetry={retry}
      />
    )
  }

  const title = isGlobal ? 'Global Overview' : `${branch} Branch Overview`

  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        subtitle="A live view of stock, cash sales, and outstanding credit."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Revenue"
          value={formatMoney(totalRevenue)}
          hint={`${sales.length} cash sales recorded`}
          tone="emerald"
          icon={<DollarSign className="h-5 w-5" />}
        />
        <StatCard
          label="Total Stock Weight"
          value={formatNumber(totalStockWeight)}
          hint={`${stocks.length} stock records`}
          tone="slate"
          icon={<Scale className="h-5 w-5" />}
        />
        <StatCard
          label="Outstanding Credit"
          value={formatMoney(outstandingCredit)}
          hint={`${credits.length} credit accounts`}
          tone={outstandingCredit > 0 ? 'amber' : 'emerald'}
          icon={<CreditCard className="h-5 w-5" />}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card title="Sales Trend" description="Last seven cash sales by amount paid">
          {salesTrend.length === 0 ? (
            <p className="py-16 text-center text-sm text-slate-500">No sales available.</p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={salesTrend} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis
                    width={64}
                    tick={{ fontSize: 11 }}
                    tickFormatter={(value: number) => formatNumber(value)}
                  />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="amount"
                    name="Amount Paid"
                    stroke="#047857"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card title="Stock Distribution" description="Tonnage by produce">
          {stockDistribution.length === 0 ? (
            <p className="py-16 text-center text-sm text-slate-500">No stock available.</p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stockDistribution} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis
                    width={56}
                    tick={{ fontSize: 11 }}
                    tickFormatter={(value: number) => formatNumber(value)}
                  />
                  <Tooltip cursor={{ fill: '#f1f5f9' }} />
                  <Bar dataKey="tonnage" name="Tonnage" fill="#0f766e" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      <Card title="Recent Transactions" description="Last five cash sales" bodyClassName="p-0">
        <DataTable
          columns={columns}
          rows={recentTransactions}
          keyOf={(row) =>
            row._id ??
            row.id ??
            `${row.produceName}-${row.buyerName}-${row.dateOfSale}-${row.timePurchaseMade}`
          }
          emptyMessage="No recent transactions."
        />
      </Card>
    </div>
  )
}
