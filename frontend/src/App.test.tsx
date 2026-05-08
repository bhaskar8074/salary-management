import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactElement } from 'react'
import { render, screen } from '@testing-library/react'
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
    create: vi.fn(),
    show: vi.fn(),
    update: vi.fn(),
    destroy: vi.fn(),
  },
}))

vi.mock('./api/insights', () => ({
  insightsApi: {
    byCountry: vi.fn(async () => []),
  },
}))

function wrapper(ui: ReactElement) {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  })
  return (
    <QueryClientProvider client={client}>
      <MemoryRouter>{ui}</MemoryRouter>
    </QueryClientProvider>
  )
}

describe('App', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders the employees workspace', async () => {
    render(wrapper(<App />))
    expect(
      await screen.findByRole('heading', { name: /employees/i }),
    ).toBeInTheDocument()
  })
})
