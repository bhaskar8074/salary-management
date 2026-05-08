import { NavLink, Navigate, Route, Routes } from 'react-router-dom'

import { cn } from '@/lib/utils'

import EmployeesPage from './pages/EmployeesPage'
import InsightsPage from './pages/InsightsPage'

function App() {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'text-sm font-medium transition-colors',
      isActive ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
    )

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <nav
          className="mx-auto flex max-w-7xl items-center gap-6 px-4 py-3"
          aria-label="Main"
        >
          <NavLink to="/" className={linkClass} end>
            Employees
          </NavLink>
          <NavLink to="/insights" className={linkClass}>
            Insights
          </NavLink>
        </nav>
      </header>
      <Routes>
        <Route path="/" element={<EmployeesPage />} />
        <Route path="/insights" element={<InsightsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  )
}

export default App
