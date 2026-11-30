import { lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { ProtectedRoute, RootRedirect } from '@/app/ProtectedRoute'
import {
  loadCreditHistoryPage,
  loadCreditSalesPage,
  loadOverviewPage,
  loadProcurementPage,
  loadSalesHistoryPage,
  loadSalesPage,
  loadStockOverviewPage,
  loadStockSummaryPage,
  loadTotalSalesPage,
  loadUsersPage,
} from '@/app/routePreloads'
import { LoginPage } from '@/features/auth/LoginPage'

const OverviewPage = lazy(loadOverviewPage)
const StockSummaryPage = lazy(loadStockSummaryPage)
const StockOverviewPage = lazy(loadStockOverviewPage)
const SalesPage = lazy(loadSalesPage)
const CreditSalesPage = lazy(loadCreditSalesPage)
const ProcurementPage = lazy(loadProcurementPage)
const SalesHistoryPage = lazy(loadSalesHistoryPage)
const CreditHistoryPage = lazy(loadCreditHistoryPage)
const TotalSalesPage = lazy(loadTotalSalesPage)
const UsersPage = lazy(loadUsersPage)

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route path="/dashboard/director" element={<OverviewPage isGlobal />} />
          <Route path="/dashboard/roleDashboard" element={<OverviewPage />} />
          <Route path="/dashboard/total-sales" element={<TotalSalesPage />} />
          <Route path="/dashboard/stock-summary" element={<StockSummaryPage />} />
          <Route path="/dashboard/stock-branch" element={<StockOverviewPage />} />
          <Route path="/dashboard/produce" element={<ProcurementPage />} />
          <Route path="/dashboard/sales" element={<SalesPage />} />
          <Route path="/dashboard/credit-sales" element={<CreditSalesPage />} />
          <Route path="/dashboard/sales-branch" element={<SalesHistoryPage />} />
          <Route path="/dashboard/credit-branch" element={<CreditHistoryPage />} />
          <Route path="/dashboard/user" element={<UsersPage />} />
        </Route>
      </Route>
      <Route path="/" element={<RootRedirect />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}
