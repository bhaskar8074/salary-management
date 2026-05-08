import { describe, expect, it } from 'vitest'

import { EmployeeFormValuesSchema, EmployeeSchema } from '../schema'

const validEmployee = {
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

describe('EmployeeSchema', () => {
  it('accepts a valid employee object', () => {
    expect(EmployeeSchema.parse(validEmployee)).toMatchObject(validEmployee)
  })

  it('rejects missing first_name', () => {
    const result = EmployeeSchema.safeParse({
      ...validEmployee,
      first_name: '',
    })
    expect(result.success).toBe(false)
  })

  it('rejects invalid email', () => {
    const result = EmployeeSchema.safeParse({
      ...validEmployee,
      email: 'invalid',
    })
    expect(result.success).toBe(false)
  })

  it('rejects non-positive salary', () => {
    const result = EmployeeSchema.safeParse({
      ...validEmployee,
      salary_cents: 0,
    })
    expect(result.success).toBe(false)
  })

  it('rejects invalid country code', () => {
    const result = EmployeeSchema.safeParse({
      ...validEmployee,
      country: 'USA',
    })
    expect(result.success).toBe(false)
  })
})

describe('EmployeeFormValuesSchema', () => {
  const validForm = {
    first_name: 'Ada',
    last_name: 'Lovelace',
    email: 'ada@example.com',
    job_title: 'Engineer',
    department: 'Engineering',
    country: 'us',
    salary_dollars: 120000,
    currency: 'USD',
    hire_date: '2024-06-01',
    employment_type: 'full_time' as const,
  }

  it('uppercases ISO country codes', () => {
    const parsed = EmployeeFormValuesSchema.parse(validForm)
    expect(parsed.country).toBe('US')
  })

  it('rejects non-positive salaries', () => {
    const result = EmployeeFormValuesSchema.safeParse({
      ...validForm,
      salary_dollars: -1,
    })
    expect(result.success).toBe(false)
  })
})
