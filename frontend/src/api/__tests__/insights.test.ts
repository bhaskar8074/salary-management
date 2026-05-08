import { beforeEach, describe, expect, it, vi } from 'vitest'

import { insightsApi } from '../insights'
import { apiClient } from '../client'

vi.mock('../client', () => ({
  apiClient: {
    get: vi.fn(),
  },
}))

describe('insightsApi', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('fetches by_country aggregations', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({
      data: {
        data: [{ country: 'US', min: 100, max: 200, avg: 150, count: 2 }],
      },
    })

    const result = await insightsApi.byCountry()

    expect(apiClient.get).toHaveBeenCalledWith('/api/v1/insights/by_country')
    expect(result[0].country).toBe('US')
  })

  it('fetches by_job_title, percentiles, and headcount', async () => {
    vi.mocked(apiClient.get)
      .mockResolvedValueOnce({
        data: {
          data: { country: 'US', job_title: 'Developer', avg: 123, count: 1 },
        },
      })
      .mockResolvedValueOnce({
        data: {
          data: [{ country: 'US', p25: 10, p50: 20, p75: 30, p90: 40 }],
        },
      })
      .mockResolvedValueOnce({
        data: {
          data: [{ department: 'Engineering', count: 3, avg_salary: 100 }],
        },
      })

    const byJob = await insightsApi.byJobTitle('US', 'Developer')
    const percentiles = await insightsApi.percentiles()
    const headcount = await insightsApi.headcount()

    expect(apiClient.get).toHaveBeenNthCalledWith(
      1,
      '/api/v1/insights/by_job_title',
      { params: { country: 'US', job_title: 'Developer' } },
    )
    expect(apiClient.get).toHaveBeenNthCalledWith(
      2,
      '/api/v1/insights/percentiles',
    )
    expect(apiClient.get).toHaveBeenNthCalledWith(3, '/api/v1/insights/headcount')
    expect(byJob.avg).toBe(123)
    expect(percentiles[0].p90).toBe(40)
    expect(headcount[0].department).toBe('Engineering')
  })
})
