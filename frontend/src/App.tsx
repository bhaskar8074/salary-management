import { NavLink, Route, Routes } from 'react-router-dom'

import { cn } from '@/lib/utils'

import { ErrorBoundary } from './components/ErrorBoundary'
import { ThemeToggle } from './components/ThemeToggle'

import EmployeesPage from './pages/EmployeesPage'
import InsightsPage from './pages/InsightsPage'
import NotFoundPage from './pages/NotFoundPage'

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
          <NavLink
            to="/"
            className="flex items-center gap-2 text-left outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-ring"
            end
          >
            <span className="font-heading text-lg font-bold tracking-tight">Salary</span>
            <span className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
              Management
            </span>
          </NavLink>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <nav className="flex flex-wrap gap-1" aria-label="Main">
              <NavLink to="/" className={linkClass} end>
                Employees
              </NavLink>
              <NavLink to="/insights" className={linkClass}>
                Insights
              </NavLink>
            </nav>
            <ThemeToggle />
          </div>
        </div>
      </header>
      <div className="min-h-[calc(100vh-4.5rem)] bg-gradient-to-b from-slate-100/90 via-background to-background dark:from-slate-950/80 dark:via-background dark:to-background">
        <ErrorBoundary>
          <Routes>
            <Route path="/" element={<EmployeesPage />} />
            <Route path="/insights" element={<InsightsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </ErrorBoundary>
      </div>
    </div>
  )
}

export default App
