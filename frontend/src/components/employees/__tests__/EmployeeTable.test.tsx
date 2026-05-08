import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { EmployeeTable } from '../EmployeeTable'

const sampleEmployee = {
  id: 1,
  first_name: 'Ada',
  last_name: 'Lovelace',
  full_name: 'Ada Lovelace',
  email: 'ada@example.com',
  job_title: 'Engineer',
  department: 'Engineering',
  country: 'US',
  salary_cents: 120_000_00,
  currency: 'USD',
  hire_date: '2024-01-01',
  employment_type: 'full_time' as const,
  manager_id: null,
}

describe('EmployeeTable', () => {
  it('renders employee rows and calls actions', async () => {
    const user = userEvent.setup()
    const onEdit = vi.fn()
    const onDeleteClick = vi.fn()

    render(
      <EmployeeTable
        rows={[sampleEmployee]}
        meta={{
          page: 1,
          per_page: 25,
          total: 1,
          total_pages: 1,
        }}
        perPage={25}
        onPageChange={() => {}}
        onPerPageChange={() => {}}
        onEdit={onEdit}
        onDeleteClick={onDeleteClick}
      />,
    )

    expect(screen.getByText(/Ada Lovelace/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /edit/i }))
    await user.click(screen.getByRole('button', { name: /delete/i }))

    expect(onEdit).toHaveBeenCalledWith(sampleEmployee)
    expect(onDeleteClick).toHaveBeenCalledWith(sampleEmployee)
  })
})
