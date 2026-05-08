import { z } from 'zod'

const isoCountryCode = /^[A-Z]{2}$/

/** Shared with serializers, forms, and selects. */
export const EMPLOYMENT_TYPE_VALUES = ['full_time', 'part_time', 'contractor'] as const

export const EmployeeSchema = z.object({
  id: z.number().int().positive(),
  first_name: z.string().trim().min(1),
  last_name: z.string().trim().min(1),
  full_name: z.string().trim().min(1),
  email: z.string().email(),
  job_title: z.string().trim().min(1),
  department: z.string().trim().min(1),
  country: z.string().regex(isoCountryCode),
  salary_cents: z.number().int().positive(),
  currency: z.string().trim().min(1).default('USD'),
  hire_date: z.string().date(),
  employment_type: z.enum(EMPLOYMENT_TYPE_VALUES),
  manager_id: z.number().int().positive().nullable(),
  created_at: z.string().datetime().optional(),
  updated_at: z.string().datetime().optional(),
})

export const EmployeeCreateSchema = EmployeeSchema.omit({
  id: true,
  full_name: true,
  created_at: true,
  updated_at: true,
}).extend({
  manager_id: z.number().int().positive().nullable().optional(),
})

export const EmployeeUpdateSchema = EmployeeCreateSchema.partial()

export const EmployeesListResponseSchema = z.object({
  data: z.array(EmployeeSchema),
  meta: z.object({
    page: z.number().int().positive(),
    per_page: z.number().int().positive(),
    total: z.number().int().nonnegative(),
    total_pages: z.number().int().nonnegative(),
  }),
})

/** RHF-friendly: salary entered in major units for UX; maps to cents on submit. */
export const EmployeeFormValuesSchema = z.object({
  first_name: z.string().trim().min(1),
  last_name: z.string().trim().min(1),
  email: z.string().email(),
  job_title: z.string().trim().min(1),
  department: z.string().trim().min(1),
  country: z
    .string()
    .trim()
    .min(1)
    .transform((s) => s.toUpperCase())
    .refine((c) => isoCountryCode.test(c), 'Use a valid 2-letter country code'),
  salary_dollars: z.number().positive(),
  currency: z.string().trim().min(1),
  hire_date: z.string().min(1),
  employment_type: z.enum(EMPLOYMENT_TYPE_VALUES),
})

export type EmployeeFormValues = z.infer<typeof EmployeeFormValuesSchema>
