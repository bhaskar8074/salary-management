import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { CountryStatsCard } from '../CountryStatsCard'

const rows = [
  { country: 'DE', min: 50, max: 150, avg: 100, count: 2 },
  { country: 'US', min: 80, max: 200, avg: 120, count: 5 },
]

const mockUseCountryStats = vi.fn()

vi.mock('../../../features/insights/hooks', () => ({
  useCountryStats: () => mockUseCountryStats(),
}))

describe('CountryStatsCard', () => {
  beforeEach(() => {
    mockUseCountryStats.mockReturnValue({
      data: rows,
      isPending: false,
      isError: false,
      error: null,
    })
  })

  it('sorts by average ascending when the column header is toggled', async () => {
    const user = userEvent.setup()

    render(<CountryStatsCard />)

    const table = screen.getByRole('table')
    const avgBtn = within(table).getByRole('button', { name: /average/i })

    await user.click(avgBtn)
    const cells = within(table).getAllByRole('cell')
    const firstCountry = cells[0]?.textContent
    expect(firstCountry).toBe('DE')

    await user.click(avgBtn)
    const cellsAfter = within(table).getAllByRole('cell')
    expect(cellsAfter[0]?.textContent).toBe('US')
  })
})
