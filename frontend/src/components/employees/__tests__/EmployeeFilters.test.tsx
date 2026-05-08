import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { EmployeesFilterToolbar } from '../EmployeeFilters'

describe('EmployeesFilterToolbar', () => {
  it('invokes callbacks when typing search', async () => {
    const user = userEvent.setup()
    const onSearchChange = vi.fn()

    render(
      <EmployeesFilterToolbar
        country=""
        jobTitle=""
        search=""
        countryOptions={['US']}
        jobTitleOptions={['Engineer']}
        optionsPending={false}
        onCountryChange={() => {}}
        onJobTitleChange={() => {}}
        onSearchChange={onSearchChange}
      />,
    )

    await user.type(screen.getByRole('searchbox'), 'ada')

    expect(onSearchChange.mock.calls.flat().join('')).toBe('ada')
  })
})
