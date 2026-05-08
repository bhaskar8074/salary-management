import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactElement } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ThemeProvider } from 'next-themes'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import App from './App'

const emptyList = {
  data: [] as never[],
  meta: { page: 1, per_page: 25, total: 0, total_pages: 0 },
}

vi.mock('./api/employees', () => ({
  employeesApi: {
    list: vi.fn(async () => emptyList),
    facets: vi.fn(async () => ({ job_titles: ['Engineer', 'Designer'] })),
    create: vi.fn(),
    show: vi.fn(),
    update: vi.fn(),
    destroy: vi.fn(),
  },
}))

vi.mock('./api/insights', () => ({
  insightsApi: {
    byCountry: vi.fn(async () => []),
    byJobTitle: vi.fn(async () => ({
      country: 'US',
      job_title: 'Engineer',
      avg: 100,
      count: 1,
    })),
    percentiles: vi.fn(async () => []),
    headcount: vi.fn(async () => []),
  },
}))

function wrapper(ui: ReactElement, initialEntries = ['/']) {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  })
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      <QueryClientProvider client={client}>
        <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
      </QueryClientProvider>
    </ThemeProvider>
  )
}

describe('App', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders the employees workspace', async () => {
    render(wrapper(<App />))
    expect(
      await screen.findByRole('heading', { name: /people & payroll/i }),
    ).toBeInTheDocument()
  })

  it('navigates to the insights dashboard', async () => {
    const user = userEvent.setup()
    render(wrapper(<App />))

    await user.click(screen.getByRole('link', { name: /^insights$/i }))

    expect(
      await screen.findByRole('heading', { name: /salary insights/i }),
    ).toBeInTheDocument()
  })

  it('shows the not-found page for unknown routes', async () => {
    render(wrapper(<App />, ['/this-route-does-not-exist']))

    expect(await screen.findByRole('heading', { name: /page not found/i })).toBeInTheDocument()
  })
})
