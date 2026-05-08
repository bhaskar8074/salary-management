import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { insightsApi } from '../../../api/insights'
import { useCountryStats, useJobTitleCohort } from '../hooks'

vi.mock('../../../api/insights', () => ({
  insightsApi: {
    byCountry: vi.fn(async () => [
      { country: 'US', min: 100, max: 500, avg: 300, count: 4 },
    ]),
    byJobTitle: vi.fn(async () => ({
      country: 'US',
      job_title: 'Engineer',
      avg: 250,
      count: 2,
    })),
    percentiles: vi.fn(async () => []),
    headcount: vi.fn(async () => []),
  },
}))

function createWrapper() {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  })
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>
  }
}

describe('insights hooks', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('useCountryStats loads by_country rows', async () => {
    const { result } = renderHook(() => useCountryStats(), {
      wrapper: createWrapper(),
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(result.current.data?.[0]?.country).toBe('US')
    expect(insightsApi.byCountry).toHaveBeenCalled()
  })

  it('useJobTitleCohort does not fetch without country and title', () => {
    renderHook(() => useJobTitleCohort(undefined, undefined), {
      wrapper: createWrapper(),
    })

    expect(insightsApi.byJobTitle).not.toHaveBeenCalled()
  })

  it('useJobTitleCohort fetches cohort when both params are set', async () => {
    const { result } = renderHook(
      () => useJobTitleCohort('US', 'Engineer'),
      { wrapper: createWrapper() },
    )

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(result.current.data?.avg).toBe(250)
    expect(insightsApi.byJobTitle).toHaveBeenCalledWith('US', 'Engineer')
  })
})
