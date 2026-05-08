import { beforeEach, describe, expect, it, vi } from 'vitest'

import { employeesApi } from '../employees'
import { apiClient } from '../client'

vi.mock('../client', () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}))

const sampleEmployee = {
  id: 1,
  first_name: 'Ada',
  last_name: 'Lovelace',
  full_name: 'Ada Lovelace',
  email: 'ada@example.com',
  job_title: 'Engineer',
  department: 'Engineering',
  country: 'US',
  salary_cents: 120000,
  currency: 'USD',
  hire_date: '2024-01-01',
  employment_type: 'full_time',
  manager_id: null,
}

describe('employeesApi', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('facets fetches distinct job titles', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({
      data: { data: { job_titles: ['A', 'B'] } },
    })

    const result = await employeesApi.facets({ country: 'US' })

    expect(apiClient.get).toHaveBeenCalledWith('/api/v1/employees/facets', {
      params: { country: 'US' },
    })
    expect(result.job_titles).toEqual(['A', 'B'])
  })

  it('list calls correct endpoint with params', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({
      data: {
        data: [sampleEmployee],
        meta: { page: 1, per_page: 25, total: 1, total_pages: 1 },
      },
    })

    const result = await employeesApi.list({ country: 'US', page: 1 })

    expect(apiClient.get).toHaveBeenCalledWith('/api/v1/employees', {
      params: { country: 'US', page: 1 },
    })
    expect(result.data).toHaveLength(1)
  })

  it('create posts to endpoint and returns created employee', async () => {
    vi.mocked(apiClient.post).mockResolvedValue({
      data: { data: sampleEmployee },
    })

    const payload = {
      first_name: 'Ada',
      last_name: 'Lovelace',
      email: 'ada@example.com',
      job_title: 'Engineer',
      department: 'Engineering',
      country: 'US',
      salary_cents: 120000,
      currency: 'USD',
      hire_date: '2024-01-01',
      employment_type: 'full_time' as const,
      manager_id: null,
    }
    const result = await employeesApi.create(payload)

    expect(apiClient.post).toHaveBeenCalledWith('/api/v1/employees', {
      employee: payload,
    })
    expect(result.id).toBe(1)
  })

  it('show, update, and destroy call expected endpoints', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({
      data: { data: sampleEmployee },
    })
    vi.mocked(apiClient.patch).mockResolvedValue({
      data: {
        data: { ...sampleEmployee, job_title: 'Lead Engineer' },
      },
    })
    vi.mocked(apiClient.delete).mockResolvedValue({ data: {} })

    const shown = await employeesApi.show(1)
    const updated = await employeesApi.update(1, { job_title: 'Lead Engineer' })
    await employeesApi.destroy(1)

    expect(apiClient.get).toHaveBeenCalledWith('/api/v1/employees/1')
    expect(apiClient.patch).toHaveBeenCalledWith('/api/v1/employees/1', {
      employee: { job_title: 'Lead Engineer', currency: 'USD' },
    })
    expect(apiClient.delete).toHaveBeenCalledWith('/api/v1/employees/1')
    expect(shown.full_name).toBe('Ada Lovelace')
    expect(updated.job_title).toBe('Lead Engineer')
  })
})
