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

export const employeesApi = {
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
