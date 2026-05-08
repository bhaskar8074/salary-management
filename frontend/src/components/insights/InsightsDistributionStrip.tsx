import { useMemo } from 'react'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

import { formatCentsShort } from '../../features/insights/format'
import { usePercentiles } from '../../features/insights/hooks'

type Row = {
  country: string
  p25: number
  p50: number
  p75: number
  p90: number
}

function MiniBars({ row }: { row: Row }) {
  const values = [row.p25, row.p50, row.p75, row.p90]
  const max = Math.max(...values, 1)
  return (
    <div className="flex h-14 flex-1 items-end justify-center gap-1" aria-hidden>
      {values.map((v, i) => {
        const h = Math.max(12, Math.round((v / max) * 48))
        return (
          <div
            key={`${row.country}-${i}`}
            className="w-2 rounded-t-md bg-gradient-to-t from-violet-600/80 to-violet-400/90 dark:from-violet-400 dark:to-violet-200"
            style={{ height: `${h}px` }}
            title={formatCentsShort(v)}
          />
        )
      })}
    </div>
  )
}

export function InsightsDistributionStrip() {
  const { data, isPending, isError, error } = usePercentiles()

  const sorted = useMemo(() => {
    if (!data?.length) return []
    return [...data].sort((a, b) => b.p50 - a.p50).slice(0, 5)
  }, [data])

  if (isPending) {
    return <Skeleton className="h-40 w-full rounded-2xl" />
  }

  if (isError) {
    return (
      <p className="text-sm text-destructive" role="alert">
        {error instanceof Error ? error.message : 'Could not load distributions.'}
      </p>
    )
  }

  if (sorted.length === 0) {
    return null
  }

  return (
    <Card className="overflow-hidden border-0 shadow-md ring-1 ring-black/5 dark:ring-white/10">
      <CardHeader className="border-b bg-muted/30 pb-4">
        <CardTitle className="text-lg font-semibold">Median leaders at a glance</CardTitle>
        <CardDescription>
          Top markets by P50 — micro-bars show P25 → P90 shape (scaled per country).
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-5">
        {sorted.map((row) => (
          <div
            key={row.country}
            className="flex flex-col rounded-xl border bg-gradient-to-b from-card to-muted/20 p-3 ring-1 ring-black/[0.03] dark:ring-white/5"
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-bold">{row.country}</span>
              <span className="text-xs tabular-nums text-muted-foreground">
                P50 {formatCentsShort(row.p50)}
              </span>
            </div>
            <MiniBars row={row} />
            <p className="mt-2 text-center text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
              P25 · P50 · P75 · P90
            </p>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
