import { z } from 'zod'

import { apiClient } from './client'
import {
  EmployeeCreateSchema,
  EmployeeSchema,
  EmployeeUpdateSchema,
  EmployeesListResponseSchema,
} from '../features/employees/schema'
import type {
  Employee,
  EmployeeCreateInput,
  EmployeeFilters,
  EmployeeUpdateInput,
  EmployeesListResponse,
} from '../features/employees/types'

const EmployeeFacetsResponseSchema = z.object({
  data: z.object({
    job_titles: z.array(z.string()),
  }),
})

export type EmployeeFacets = z.infer<typeof EmployeeFacetsResponseSchema>['data']

export const employeesApi = {
  /** Distinct job titles from the database (not a single list page — avoids skewed samples). */
  async facets(params: { country?: string } = {}): Promise<EmployeeFacets> {
    const response = await apiClient.get('/api/v1/employees/facets', {
      params: params.country ? { country: params.country } : {},
    })
    return EmployeeFacetsResponseSchema.parse(response.data).data
  },

  async list(filters: EmployeeFilters = {}): Promise<EmployeesListResponse> {
    const response = await apiClient.get('/api/v1/employees', { params: filters })
    return EmployeesListResponseSchema.parse(response.data)
  },

  async create(payload: EmployeeCreateInput): Promise<Employee> {
    const input = EmployeeCreateSchema.parse(payload)
    const response = await apiClient.post('/api/v1/employees', { employee: input })
    return EmployeeSchema.parse(response.data.data)
  },

  async show(id: number): Promise<Employee> {
    const response = await apiClient.get(`/api/v1/employees/${id}`)
    return EmployeeSchema.parse(response.data.data)
  },

  async update(id: number, payload: EmployeeUpdateInput): Promise<Employee> {
    const input = EmployeeUpdateSchema.parse(payload)
    const response = await apiClient.patch(`/api/v1/employees/${id}`, {
      employee: input,
    })
    return EmployeeSchema.parse(response.data.data)
  },

  async destroy(id: number): Promise<void> {
    await apiClient.delete(`/api/v1/employees/${id}`)
  },
}
