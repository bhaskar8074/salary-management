import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { toast } from 'sonner'

import { employeesApi } from '../../api/employees'
import { insightsApi } from '../../api/insights'
import type {
  EmployeeCreateInput,
  EmployeeFilters,
  EmployeeUpdateInput,
} from './types'

const ALL_SENTINEL = '__all__'

export function sentinelToFilterValue(v: string) {
  return v === ALL_SENTINEL ? '' : v
}

export function filterValueToSentinel(v: string) {
  return v === '' ? ALL_SENTINEL : v
}

export function normalizedListFilters(
  overrides: EmployeeFilters & { page?: number; per_page?: number },
): EmployeeFilters {
  const page = overrides.page && overrides.page > 0 ? overrides.page : 1
  const perPage =
    overrides.per_page && overrides.per_page > 0
      ? Math.min(overrides.per_page, 100)
      : 25

  const next: EmployeeFilters = { page, per_page: perPage }

  if (overrides.country) next.country = overrides.country
  if (overrides.job_title) next.job_title = overrides.job_title
  if (overrides.department) next.department = overrides.department
  if (overrides.search) next.search = overrides.search

  return next
}

export function useEmployees(filters: EmployeeFilters) {
  const params = normalizedListFilters(filters)
  return useQuery({
    queryKey: ['employees', 'list', params],
    queryFn: () => employeesApi.list(params),
    placeholderData: keepPreviousData,
  })
}

export function useEmployeeFilterOptions(selectedCountry?: string) {
  return useQuery({
    queryKey: ['employees', 'filter-options', selectedCountry ?? ''],
    staleTime: 60_000,
    queryFn: async () => {
      const byCountryRows = await insightsApi.byCountry()
      const titlesRes = await employeesApi.list({
        page: 1,
        per_page: 100,
        ...(selectedCountry ? { country: selectedCountry } : {}),
      })
      const countries = [...new Set(byCountryRows.map((r) => r.country))].sort()
      const jobTitles = [...new Set(titlesRes.data.map((e) => e.job_title))].sort()

      return { countries, jobTitles }
    },
  })
}

export function useCreateEmployee() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: EmployeeCreateInput) => employeesApi.create(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['employees'] })
      void queryClient.invalidateQueries({ queryKey: ['employees', 'filter-options'] })
      toast.success('Employee created')
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Could not create employee')
    },
  })
}

export function useUpdateEmployee() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: EmployeeUpdateInput }) =>
      employeesApi.update(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['employees'] })
      toast.success('Employee updated')
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Could not update employee')
    },
  })
}

export function useDestroyEmployee() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => employeesApi.destroy(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['employees'] })
      void queryClient.invalidateQueries({ queryKey: ['employees', 'filter-options'] })
      toast.success('Employee deleted')
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Could not delete employee')
    },
  })
}
