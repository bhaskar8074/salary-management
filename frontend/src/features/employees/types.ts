import type { z } from 'zod'

import {
  EmployeeCreateSchema,
  EmployeeSchema,
  EmployeeUpdateSchema,
  EmployeesListResponseSchema,
} from './schema'

export type Employee = z.infer<typeof EmployeeSchema>
export type EmployeeCreateInput = z.infer<typeof EmployeeCreateSchema>
export type EmployeeUpdateInput = z.infer<typeof EmployeeUpdateSchema>
export type EmployeesListResponse = z.infer<typeof EmployeesListResponseSchema>

export type EmployeeFilters = Partial<{
  country: string
  job_title: string
  department: string
  search: string
  page: number
  per_page: number
}>
