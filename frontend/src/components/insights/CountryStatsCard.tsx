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
        className="inline-flex items-center gap-0.5 font-medium hover:text-foreground"
        onClick={() => toggleSort(column)}
      >
        {label}
        <span className="text-muted-foreground">{arrow}</span>
      </button>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Salary by country</CardTitle>
        <CardDescription>
          Min, max, and average salaries in cents aggregated per ISO country code.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isPending ? (
          <div className="space-y-2">
            {[0, 1, 2, 3, 4].map((i) => (
              <Skeleton key={`cs-${i}`} className="h-10 w-full" />
            ))}
          </div>
        ) : isError ? (
          <p className="text-sm text-destructive" role="alert">
            {error instanceof Error ? error.message : 'Could not load country stats.'}
          </p>
        ) : rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">No country-level data yet.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-28">{headerLabel('country', 'Country')}</TableHead>
                <TableHead className="text-right">{headerLabel('min', 'Min')}</TableHead>
                <TableHead className="text-right">{headerLabel('max', 'Max')}</TableHead>
                <TableHead className="text-right">{headerLabel('avg', 'Average')}</TableHead>
                <TableHead className="text-right">{headerLabel('count', 'Employees')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.country}>
                  <TableCell className="font-medium">{row.country}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatCents(row.min)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatCents(row.max)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatCents(row.avg)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{row.count}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  )
}
