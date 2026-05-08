import { Flame } from 'lucide-react'
import { useMemo } from 'react'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

import { formatCents } from '../../features/insights/format'
import { useCountryStats } from '../../features/insights/hooks'

/** Relative pay spread (max−min) / average — higher means wider band vs typical. */
function spreadRatio(row: { min: number; max: number; avg: number }) {
  if (row.avg <= 0) return 0
  return (row.max - row.min) / row.avg
}

export function InsightsPayDynamics() {
  const { data, isPending, isError, error } = useCountryStats()

  const ranked = useMemo(() => {
    if (!data?.length) return []
    return [...data]
      .map((row) => ({
        ...row,
        ratio: spreadRatio(row),
      }))
      .sort((a, b) => b.ratio - a.ratio)
      .slice(0, 6)
  }, [data])

  const maxRatio = ranked[0]?.ratio ?? 1

  if (isPending) {
    return <Skeleton className="h-56 w-full rounded-2xl" />
  }

  if (isError) {
    return (
      <p className="text-sm text-destructive" role="alert">
        {error instanceof Error ? error.message : 'Could not load pay dynamics.'}
      </p>
    )
  }

  if (ranked.length === 0) {
    return null
  }

  return (
    <Card className="overflow-hidden border-0 shadow-md ring-1 ring-black/5 dark:ring-white/10">
      <CardHeader className="border-b bg-gradient-to-r from-orange-50/80 to-transparent pb-4 dark:from-orange-950/25">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-500 text-white shadow-sm">
            <Flame className="h-5 w-5" aria-hidden />
          </div>
          <div>
            <CardTitle className="text-lg font-semibold">Pay band volatility</CardTitle>
            <CardDescription>
              Markets where min–max range is largest relative to average (wider bands feel more
              “volatile” for benchmarking).
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 p-6">
        {ranked.map((row) => {
          const intensity = Math.min(100, Math.round((row.ratio / maxRatio) * 100))
          return (
            <div key={row.country} className="space-y-2">
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="font-semibold tabular-nums">{row.country}</span>
                <span className="text-xs text-muted-foreground">
                  {formatCents(row.min)} → {formatCents(row.max)}
                </span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-orange-400 via-amber-400 to-yellow-300 dark:from-orange-600 dark:via-amber-600 dark:to-yellow-600"
                  style={{ width: `${intensity}%` }}
                />
              </div>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
