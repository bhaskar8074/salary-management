import { useMemo, useState } from 'react'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'

import {
  filterValueToSentinel,
  sentinelToFilterValue,
  useEmployeeFilterOptions,
} from '../../features/employees/hooks'
import { formatCents } from '../../features/insights/format'
import { useCountryStats, useJobTitleCohort } from '../../features/insights/hooks'

export function JobTitleLookup() {
  const [country, setCountry] = useState('')
  const [jobTitle, setJobTitle] = useState('')

  const countriesQuery = useCountryStats()
  const countries = useMemo(
    () => [...new Set((countriesQuery.data ?? []).map((r) => r.country))].sort(),
    [countriesQuery.data],
  )

  const titleOptions = useEmployeeFilterOptions(country || undefined)
  const jobTitles = titleOptions.data?.jobTitles ?? []

  const cohort = useJobTitleCohort(country || undefined, jobTitle || undefined)

  const canLookup = Boolean(country && jobTitle)

  function resetTitlesWhenCountryChanges(nextCountry: string) {
    setCountry(nextCountry)
    setJobTitle('')
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Job title cohort</CardTitle>
        <CardDescription>
          Pick a country and job title to load the average salary for that cohort from the API.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end">
          <div className="grid min-w-0 gap-1.5 sm:max-w-[200px]">
            <span className="text-xs font-medium text-muted-foreground">Country</span>
            <Select
              value={filterValueToSentinel(country)}
              onValueChange={(v) => resetTitlesWhenCountryChanges(sentinelToFilterValue(v ?? ''))}
              disabled={countriesQuery.isPending}
            >
              <SelectTrigger className="w-full min-w-0 justify-between">
                <SelectValue placeholder="Select country" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={filterValueToSentinel('')}>Choose…</SelectItem>
                {countries.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid min-w-0 gap-1.5 sm:max-w-[280px]">
            <span className="text-xs font-medium text-muted-foreground">Job title</span>
            <Select
              value={filterValueToSentinel(jobTitle)}
              onValueChange={(v) => setJobTitle(sentinelToFilterValue(v ?? ''))}
              disabled={!country || titleOptions.isPending}
            >
              <SelectTrigger className="w-full min-w-0 justify-between">
                <SelectValue placeholder={country ? 'Select title' : 'Pick a country first'} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={filterValueToSentinel('')}>Choose…</SelectItem>
                {jobTitles.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {!canLookup ? (
          <p className="text-sm text-muted-foreground">Select both fields to load the cohort.</p>
        ) : cohort.isPending ? (
          <Skeleton className="h-16 w-full max-w-md" />
        ) : cohort.isError ? (
          <p className="text-sm text-destructive" role="alert">
            {cohort.error instanceof Error
              ? cohort.error.message
              : 'Cohort could not be loaded.'}
          </p>
        ) : cohort.data ? (
          <div className="rounded-lg border bg-muted/30 px-4 py-3">
            <p className="text-sm text-muted-foreground">Average salary (cohort)</p>
            <p className="font-heading text-2xl font-semibold tabular-nums">
              {formatCents(cohort.data.avg)}
            </p>
            <p className="text-xs text-muted-foreground">
              Based on {cohort.data.count} employee{cohort.data.count === 1 ? '' : 's'} matching{' '}
              <span className="font-medium text-foreground">{cohort.data.job_title}</span> in{' '}
              {cohort.data.country}.
            </p>
          </div>
        ) : null}
      </CardContent>
    </Card>
  )
}
