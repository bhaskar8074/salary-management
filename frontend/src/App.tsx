import { NavLink, Navigate, Route, Routes } from 'react-router-dom'

import { cn } from '@/lib/utils'

import EmployeesPage from './pages/EmployeesPage'
import InsightsPage from './pages/InsightsPage'

function App() {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'rounded-full px-4 py-2 text-sm font-medium transition-colors',
      isActive
        ? 'bg-foreground text-background shadow-sm'
        : 'text-muted-foreground hover:bg-muted hover:text-foreground',
    )

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/90 shadow-sm backdrop-blur-md supports-[backdrop-filter]:bg-background/80">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <span className="font-heading text-lg font-bold tracking-tight">Salary</span>
            <span className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
              Management
            </span>
          </div>
          <nav className="flex flex-wrap gap-1" aria-label="Main">
            <NavLink to="/" className={linkClass} end>
              Employees
            </NavLink>
            <NavLink to="/insights" className={linkClass}>
              Insights
            </NavLink>
          </nav>
        </div>
      </header>
      <div className="min-h-[calc(100vh-4.5rem)] bg-gradient-to-b from-slate-100/90 via-background to-background dark:from-slate-950/80 dark:via-background dark:to-background">
        <Routes>
          <Route path="/" element={<EmployeesPage />} />
          <Route path="/insights" element={<InsightsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  )
}

export default App
