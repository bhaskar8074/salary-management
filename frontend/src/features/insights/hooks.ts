import { useQuery } from '@tanstack/react-query'

import { insightsApi } from '../../api/insights'

export const insightsKeys = {
  all: ['insights'] as const,
  byCountry: () => [...insightsKeys.all, 'by_country'] as const,
  byJobTitle: (country: string, jobTitle: string) =>
    [...insightsKeys.all, 'by_job_title', country, jobTitle] as const,
  percentiles: () => [...insightsKeys.all, 'percentiles'] as const,
  headcount: () => [...insightsKeys.all, 'headcount'] as const,
}

export function useCountryStats() {
  return useQuery({
    queryKey: insightsKeys.byCountry(),
    queryFn: () => insightsApi.byCountry(),
  })
}

export function useJobTitleCohort(country: string | undefined, jobTitle: string | undefined) {
  const enabled = Boolean(country && jobTitle)

  return useQuery({
    queryKey:
      enabled && country && jobTitle
        ? insightsKeys.byJobTitle(country, jobTitle)
        : ['insights', 'by_job_title', 'idle'],
    queryFn: () => insightsApi.byJobTitle(country!, jobTitle!),
    enabled,
  })
}

export function usePercentiles() {
  return useQuery({
    queryKey: insightsKeys.percentiles(),
    queryFn: () => insightsApi.percentiles(),
  })
}

export function useHeadcountByDepartment() {
  return useQuery({
    queryKey: insightsKeys.headcount(),
    queryFn: () => insightsApi.headcount(),
  })
}
