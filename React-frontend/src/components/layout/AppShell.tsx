import { Suspense, useEffect, useState } from 'react'
import { Link, NavLink, Outlet, Navigate, useLocation } from 'react-router-dom'
import {
  Banknote,
  BarChart3,
  BookOpen,
  Boxes,
  Clock,
  LayoutDashboard,
  LogOut,
  Menu,
  PackagePlus,
  Users,
  Wheat,
  X,
  type LucideIcon,
} from 'lucide-react'
import { preloadRoutes } from '@/app/routePreloads'
import { ContentLoading } from '@/components/ui/Loading'
import {
  NAV_ITEMS,
  canAccess,
  normalizeRole,
  type NavIcon,
} from '@/lib/permissions'
import { useAuthStore } from '@/stores/authStore'

const ICONS: Record<NavIcon, LucideIcon> = {
  dashboard: LayoutDashboard,
  sales: Banknote,
  stock: Boxes,
  procurement: PackagePlus,
  credit: Clock,
  history: BookOpen,
  creditHistory: BarChart3,
  users: Users,
}

export function AppShell() {
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  useEffect(() => {
    preloadRoutes()
  }, [])

  if (!user?.token) return <Navigate to="/login" replace />

  const role = normalizeRole(user.role)
  const navItems = NAV_ITEMS.filter((item) => role && item.roles.includes(role))
  const currentLabel =
    navItems.find((item) => item.path === location.pathname)?.label ?? 'KGL Operations'
  const canRecordSale = canAccess(user.role, '/dashboard/sales')

  function handleLogout() {
    if (window.confirm('Are you sure you want to logout?')) logout()
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-800 bg-slate-900 transition-transform duration-200 lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-5">
          <Link to={navItems[0]?.path ?? '/login'} className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-emerald-600 text-white">
              <Wheat className="h-5 w-5" />
            </span>
            <span>
              <span className="block font-display text-sm font-bold text-white">KGL Operations</span>
              <span className="block text-[11px] text-slate-400">Karibu Groceries Ltd</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = ICONS[item.icon]
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-emerald-700 text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>

        <div className="border-t border-slate-800 p-4">
          <div className="mb-3 flex items-center gap-3 rounded-lg bg-slate-800/60 p-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-emerald-700 text-xs font-bold text-white">
              {user.name.slice(0, 2).toUpperCase() || 'KG'}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-xs font-semibold text-white">{user.name}</span>
              <span className="block truncate text-[11px] capitalize text-slate-400">
                {user.role}
                {user.branch ? ` · ${user.branch}` : ''}
              </span>
            </span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Workspace
              </p>
              <p className="truncate text-sm font-bold text-slate-900">{currentLabel}</p>
            </div>
            {canRecordSale && (
              <Link
                to="/dashboard/sales"
                className="hidden items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 sm:inline-flex"
              >
                <Banknote className="h-4 w-4" />
                New Cash Sale
              </Link>
            )}
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-8">
          <Suspense fallback={<ContentLoading />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  )
}
