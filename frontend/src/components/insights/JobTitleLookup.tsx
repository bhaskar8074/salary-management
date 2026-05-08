import { Briefcase, MapPin, TrendingUp } from 'lucide-react'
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
    <Card className="overflow-hidden border-0 shadow-md ring-1 ring-black/5 dark:ring-white/10">
      <CardHeader className="border-b bg-gradient-to-r from-slate-50/90 via-background to-background pb-5 dark:from-slate-900/40">
        <div className="flex gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900">
            <Briefcase className="h-6 w-6" aria-hidden />
          </div>
          <div className="space-y-1">
            <CardTitle className="text-xl font-semibold">Compare a role in a market</CardTitle>
            <CardDescription className="max-w-2xl text-sm leading-relaxed">
              Choose where people work and which job family to benchmark — we pull the cohort
              average straight from your insights endpoint, like a quick salary lookup flow.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6 p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:flex-wrap lg:items-end">
          <div className="grid min-w-0 flex-1 gap-2 lg:max-w-[220px]">
            <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <MapPin className="h-3.5 w-3.5" aria-hidden />
              Country
            </span>
            <Select
              value={filterValueToSentinel(country)}
              onValueChange={(v) => resetTitlesWhenCountryChanges(sentinelToFilterValue(v ?? ''))}
              disabled={countriesQuery.isPending}
            >
              <SelectTrigger className="h-11 rounded-xl border-border/80 bg-background shadow-sm">
                <SelectValue placeholder="Select country">
                  {country ? country : 'Select country'}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={filterValueToSentinel('')}>Select country…</SelectItem>
                {countries.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid min-w-0 flex-1 gap-2 lg:max-w-[280px]">
            <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <Briefcase className="h-3.5 w-3.5" aria-hidden />
              Job title
            </span>
            <Select
              value={filterValueToSentinel(jobTitle)}
              onValueChange={(v) => setJobTitle(sentinelToFilterValue(v ?? ''))}
              disabled={!country || titleOptions.isPending}
            >
              <SelectTrigger className="h-11 rounded-xl border-border/80 bg-background shadow-sm">
                <SelectValue placeholder="Job title">
                  {!country
                    ? 'Pick a country first'
                    : jobTitle
                      ? jobTitle
                      : 'Select job title'}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={filterValueToSentinel('')}>Select title…</SelectItem>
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
          <p className="rounded-xl bg-muted/50 px-4 py-3 text-sm text-muted-foreground">
            Select both country and job title to load the benchmark for that cohort.
          </p>
        ) : cohort.isPending ? (
          <Skeleton className="h-36 w-full max-w-xl rounded-2xl" />
        ) : cohort.isError ? (
          <p className="text-sm text-destructive" role="alert">
            {cohort.error instanceof Error
              ? cohort.error.message
              : 'Cohort could not be loaded.'}
          </p>
        ) : cohort.data ? (
          <div className="relative overflow-hidden rounded-2xl border border-emerald-200/60 bg-gradient-to-br from-emerald-50/80 via-card to-card p-6 shadow-sm dark:border-emerald-900/50 dark:from-emerald-950/40">
            <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-emerald-400/15 blur-2xl" aria-hidden />
            <div className="relative flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                  Cohort average
                </p>
                <p className="font-heading text-4xl font-bold tabular-nums tracking-tight text-foreground sm:text-5xl">
                  {formatCents(cohort.data.avg)}
                </p>
                <p className="max-w-lg text-sm leading-relaxed text-muted-foreground">
                  <span className="font-medium text-foreground">{cohort.data.job_title}</span>
                  {' · '}
                  {cohort.data.country}
                  <span className="text-muted-foreground">
                    {' '}
                    · based on {cohort.data.count.toLocaleString()} payroll record
                    {cohort.data.count === 1 ? '' : 's'}
                  </span>
                </p>
              </div>
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-md">
                <TrendingUp className="h-7 w-7" aria-hidden />
              </div>
            </div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  )
}
