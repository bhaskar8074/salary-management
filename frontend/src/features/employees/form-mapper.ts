import type { EmployeeFormValues } from './schema'
import type {
  Employee,
  EmployeeCreateInput,
  EmployeeUpdateInput,
} from './types'

export function employeeToFormValues(employee: Employee): EmployeeFormValues {
  return {
    first_name: employee.first_name,
    last_name: employee.last_name,
    email: employee.email,
    job_title: employee.job_title,
    department: employee.department,
    country: employee.country,
    salary_dollars: employee.salary_cents / 100,
    currency: employee.currency,
    hire_date: employee.hire_date,
    employment_type: employee.employment_type,
  }
}

export function emptyEmployeeFormValues(): EmployeeFormValues {
  return {
    first_name: '',
    last_name: '',
    email: '',
    job_title: '',
    department: '',
    country: 'US',
    salary_dollars: 75000,
    currency: 'USD',
    hire_date: '',
    employment_type: 'full_time',
  }
}

export function formValuesToCreatePayload(
  values: EmployeeFormValues,
): EmployeeCreateInput {
  return {
    first_name: values.first_name,
    last_name: values.last_name,
    email: values.email,
    job_title: values.job_title,
    department: values.department,
    country: values.country,
    salary_cents: Math.round(values.salary_dollars * 100),
    currency: values.currency,
    hire_date: values.hire_date,
    employment_type: values.employment_type,
    manager_id: null,
  }
}

export function formValuesToUpdatePayload(
  values: EmployeeFormValues,
): EmployeeUpdateInput {
  return formValuesToCreatePayload(values)
}
