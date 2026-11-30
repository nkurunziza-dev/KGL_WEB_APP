export const loadOverviewPage = () =>
  import('@/features/dashboard/OverviewPage').then((module) => ({ default: module.OverviewPage }))

export const loadStockSummaryPage = () =>
  import('@/features/stock/StockSummaryPage').then((module) => ({
    default: module.StockSummaryPage,
  }))

export const loadStockOverviewPage = () =>
  import('@/features/stock/StockOverviewPage').then((module) => ({
    default: module.StockOverviewPage,
  }))

export const loadSalesPage = () =>
  import('@/features/sales/SalesPage').then((module) => ({ default: module.SalesPage }))

export const loadCreditSalesPage = () =>
  import('@/features/sales/CreditSalesPage').then((module) => ({ default: module.CreditSalesPage }))

export const loadProcurementPage = () =>
  import('@/features/procurement/ProcurementPage').then((module) => ({
    default: module.ProcurementPage,
  }))

export const loadSalesHistoryPage = () =>
  import('@/features/reports/SalesHistoryPage').then((module) => ({
    default: module.SalesHistoryPage,
  }))

export const loadCreditHistoryPage = () =>
  import('@/features/reports/CreditHistoryPage').then((module) => ({
    default: module.CreditHistoryPage,
  }))

export const loadTotalSalesPage = () =>
  import('@/features/reports/TotalSalesPage').then((module) => ({ default: module.TotalSalesPage }))

export const loadUsersPage = () =>
  import('@/features/users/UsersPage').then((module) => ({ default: module.UsersPage }))

const pageLoaders = [
  loadOverviewPage,
  loadStockSummaryPage,
  loadStockOverviewPage,
  loadSalesPage,
  loadCreditSalesPage,
  loadProcurementPage,
  loadSalesHistoryPage,
  loadCreditHistoryPage,
  loadTotalSalesPage,
  loadUsersPage,
]

export function preloadRoutes() {
  const load = () => {
    void Promise.all(pageLoaders.map((loader) => loader()))
  }

  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(load, { timeout: 1500 })
    return
  }

  window.setTimeout(load, 300)
}
