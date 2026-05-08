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

const selectShell =
  'h-12 w-full min-w-0 justify-between rounded-xl border-border/80 bg-background/95 text-left shadow-md ring-1 ring-black/[0.06] transition-[box-shadow,transform] hover:ring-black/10 active:scale-[0.99] dark:bg-background/70 dark:ring-white/12 dark:hover:ring-white/18'

const selectList = 'max-h-72 min-w-[12rem] sm:min-w-[18rem]'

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

  const titlesReady = Boolean(country) && !titleOptions.isPending && !titleOptions.isError
  const noTitlesForMarket = titlesReady && jobTitles.length === 0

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
              Job titles are loaded from{' '}
              <span className="font-medium text-foreground">distinct values in your database</span> for
              the selected country — not from a single page of results.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6 p-6">
        <div className="grid gap-4 rounded-2xl border border-border/60 bg-muted/15 p-4 shadow-inner ring-1 ring-black/[0.03] dark:border-border dark:bg-muted/10 dark:ring-white/5 sm:grid-cols-2">
          <div className="grid min-w-0 gap-2">
            <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <MapPin className="h-3.5 w-3.5" aria-hidden />
              Country
            </span>
            <Select
              value={filterValueToSentinel(country)}
              onValueChange={(v) => resetTitlesWhenCountryChanges(sentinelToFilterValue(v ?? ''))}
              disabled={countriesQuery.isPending}
            >
              <SelectTrigger className={selectShell}>
                <SelectValue placeholder="Select country">
                  {country ? country : 'Select country'}
                </SelectValue>
              </SelectTrigger>
              <SelectContent className={selectList}>
                <SelectItem value={filterValueToSentinel('')}>Select country…</SelectItem>
                {countries.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid min-w-0 gap-2">
            <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <Briefcase className="h-3.5 w-3.5" aria-hidden />
              Job title
            </span>
            <Select
              key={`insight-job-title-${country || 'none'}`}
              value={filterValueToSentinel(jobTitle)}
              onValueChange={(v) => setJobTitle(sentinelToFilterValue(v ?? ''))}
              disabled={!country || titleOptions.isPending || noTitlesForMarket}
            >
              <SelectTrigger className={selectShell} aria-busy={titleOptions.isPending}>
                <SelectValue placeholder="Job title">
                  {!country
                    ? 'Pick a country first'
                    : jobTitle
                      ? jobTitle
                      : 'Select job title'}
                </SelectValue>
              </SelectTrigger>
              <SelectContent className={selectList}>
                <SelectItem value={filterValueToSentinel('')}>Select title…</SelectItem>
                {jobTitles.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {titleOptions.isError ? (
              <p className="text-xs text-destructive" role="alert">
                {titleOptions.error instanceof Error
                  ? titleOptions.error.message
                  : 'Could not load job titles.'}
              </p>
            ) : null}
            {noTitlesForMarket ? (
              <p className="text-xs text-amber-800 dark:text-amber-300">
                No job titles found for this country in the database.
              </p>
            ) : null}
          </div>
        </div>

        {titleOptions.isPending && country ? (
          <Skeleton className="h-10 w-full max-w-md rounded-xl" />
        ) : null}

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
            <div
              className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-emerald-400/15 blur-2xl"
              aria-hidden
            />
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
