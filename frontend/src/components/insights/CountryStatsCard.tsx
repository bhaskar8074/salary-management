import { Globe2 } from 'lucide-react'
import { useMemo, useState } from 'react'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

import { formatCents } from '../../features/insights/format'
import { useCountryStats } from '../../features/insights/hooks'

type SortKey = 'country' | 'min' | 'max' | 'avg' | 'count'
type SortDir = 'asc' | 'desc'

function nextDir(current: SortKey, column: SortKey, prevDir: SortDir): SortDir {
  if (current === column) {
    return prevDir === 'asc' ? 'desc' : 'asc'
  }
  return 'asc'
}

export function CountryStatsCard() {
  const { data, isPending, isError, error } = useCountryStats()
  const [sortKey, setSortKey] = useState<SortKey>('country')
  const [sortDir, setSortDir] = useState<SortDir>('asc')

  const rows = useMemo(() => {
    if (!data?.length) return []
    const next = [...data]
    next.sort((a, b) => {
      let cmp = 0
      if (sortKey === 'country') {
        cmp = a.country.localeCompare(b.country)
      } else {
        cmp = a[sortKey] - b[sortKey]
      }
      return sortDir === 'asc' ? cmp : -cmp
    })
    return next
  }, [data, sortDir, sortKey])

  function toggleSort(column: SortKey) {
    setSortDir((d) => nextDir(sortKey, column, d))
    setSortKey(column)
  }

  function headerLabel(column: SortKey, label: string) {
    const active = sortKey === column
    const arrow = active ? (sortDir === 'asc' ? ' ↑' : ' ↓') : ''
    return (
      <button
        type="button"
        className="inline-flex items-center gap-0.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground hover:text-foreground"
        onClick={() => toggleSort(column)}
      >
        {label}
        <span className="font-normal text-muted-foreground/80">{arrow}</span>
      </button>
    )
  }

  return (
    <Card className="overflow-hidden border-0 shadow-md ring-1 ring-black/5 dark:ring-white/10">
      <CardHeader className="space-y-0 border-b bg-gradient-to-r from-emerald-50/90 via-background to-background pb-5 dark:from-emerald-950/30">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-sm">
              <Globe2 className="h-6 w-6" aria-hidden />
            </div>
            <div className="space-y-1">
              <CardTitle className="text-xl font-semibold">Pay ranges by market</CardTitle>
              <CardDescription className="max-w-xl text-sm leading-relaxed">
                Sort columns to compare minimum, maximum, and average total cash comp by country.
                Amounts are shown in USD for readability (sourced from the API in cents).
              </CardDescription>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {isPending ? (
          <div className="space-y-2 p-6">
            {[0, 1, 2, 3, 4].map((i) => (
              <Skeleton key={`cs-${i}`} className="h-11 w-full rounded-lg" />
            ))}
          </div>
        ) : isError ? (
          <p className="p-6 text-sm text-destructive" role="alert">
            {error instanceof Error ? error.message : 'Could not load country stats.'}
          </p>
        ) : rows.length === 0 ? (
          <p className="p-6 text-sm text-muted-foreground">No country-level data yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-b bg-muted/40 hover:bg-muted/40">
                  <TableHead className="w-28 pl-6">{headerLabel('country', 'Market')}</TableHead>
                  <TableHead className="text-right">{headerLabel('min', 'Low')}</TableHead>
                  <TableHead className="text-right">{headerLabel('max', 'High')}</TableHead>
                  <TableHead className="text-right">{headerLabel('avg', 'Average')}</TableHead>
                  <TableHead className="pr-6 text-right">{headerLabel('count', 'Reports')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row) => (
                  <TableRow
                    key={row.country}
                    className="group border-0 transition-colors hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20"
                  >
                    <TableCell className="pl-6 font-semibold tabular-nums text-foreground">
                      {row.country}
                    </TableCell>
                    <TableCell className="text-right text-sm tabular-nums text-muted-foreground">
                      {formatCents(row.min)}
                    </TableCell>
                    <TableCell className="text-right text-sm tabular-nums text-muted-foreground">
                      {formatCents(row.max)}
                    </TableCell>
                    <TableCell className="text-right text-sm font-medium tabular-nums text-foreground">
                      {formatCents(row.avg)}
                    </TableCell>
                    <TableCell className="pr-6 text-right text-sm tabular-nums text-muted-foreground">
                      {row.count.toLocaleString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
