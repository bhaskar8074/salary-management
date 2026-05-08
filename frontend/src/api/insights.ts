import { z } from 'zod'

import { apiClient } from './client'

const ByCountryRowSchema = z.object({
  country: z.string(),
  min: z.number().int(),
  max: z.number().int(),
  avg: z.number().int(),
  count: z.number().int(),
})

const ByJobTitleSchema = z.object({
  country: z.string(),
  job_title: z.string(),
  avg: z.number().int(),
  count: z.number().int(),
})

const PercentileRowSchema = z.object({
  country: z.string(),
  p25: z.number().int(),
  p50: z.number().int(),
  p75: z.number().int(),
  p90: z.number().int(),
})

const HeadcountRowSchema = z.object({
  department: z.string(),
  count: z.number().int(),
  avg_salary: z.number().int(),
})

const listDataSchema = <T extends z.ZodTypeAny>(itemSchema: T) =>
  z.object({
    data: z.array(itemSchema),
  })

export const insightsApi = {
  async byCountry() {
    const response = await apiClient.get('/api/v1/insights/by_country')
    return listDataSchema(ByCountryRowSchema).parse(response.data).data
  },

  async byJobTitle(country: string, jobTitle: string) {
    const response = await apiClient.get('/api/v1/insights/by_job_title', {
      params: {
        country,
        job_title: jobTitle,
      },
    })
    return z.object({ data: ByJobTitleSchema }).parse(response.data).data
  },

  async percentiles() {
    const response = await apiClient.get('/api/v1/insights/percentiles')
    return listDataSchema(PercentileRowSchema).parse(response.data).data
  },

  async headcount() {
    const response = await apiClient.get('/api/v1/insights/headcount')
    return listDataSchema(HeadcountRowSchema).parse(response.data).data
  },
}
