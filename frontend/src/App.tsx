import { Navigate, Route, Routes } from 'react-router-dom'

import EmployeesPage from './pages/EmployeesPage'

function App() {
  return (
    <Routes>
      <Route path="/" element={<EmployeesPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
