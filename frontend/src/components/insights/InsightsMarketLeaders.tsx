import { Award, TrendingUp } from 'lucide-react'
import { useMemo } from 'react'

import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

import { formatCents } from '../../features/insights/format'
import { useCountryStats } from '../../features/insights/hooks'

const MEDALS = ['from-amber-400 to-amber-600', 'from-slate-300 to-slate-500', 'from-amber-700 to-amber-900']

export function InsightsMarketLeaders() {
  const { data, isPending, isError, error } = useCountryStats()

  const top = useMemo(() => {
    if (!data?.length) return []
    return [...data].sort((a, b) => b.avg - a.avg).slice(0, 3)
  }, [data])

  const maxAvg = top[0]?.avg ?? 1

  if (isPending) {
    return <Skeleton className="h-48 w-full rounded-2xl" />
  }

  if (isError) {
    return (
      <p className="text-sm text-destructive" role="alert">
        {error instanceof Error ? error.message : 'Could not load leaders.'}
      </p>
    )
  }

  if (top.length === 0) {
    return null
  }

  return (
    <Card className="overflow-hidden border-0 shadow-md ring-1 ring-black/5 dark:ring-white/10">
      <CardHeader className="border-b bg-gradient-to-r from-violet-50/80 to-transparent pb-4 dark:from-violet-950/30">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-white shadow-sm">
            <Award className="h-5 w-5" aria-hidden />
          </div>
          <div>
            <CardTitle className="text-lg font-semibold">Top markets by average pay</CardTitle>
            <CardDescription>
              Ranked from your live country rollup — bar length is relative to the leader in this list.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="grid gap-4 p-6 sm:grid-cols-3">
        {top.map((row, i) => {
          const widthPct = Math.max(8, Math.round((row.avg / maxAvg) * 100))
          return (
            <div
              key={row.country}
              className="relative overflow-hidden rounded-2xl border bg-card p-4 shadow-sm ring-1 ring-black/[0.04] dark:ring-white/10"
            >
              <div
                className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${MEDALS[i] ?? MEDALS[2]}`}
                aria-hidden
              />
              <div className="mb-3 flex items-center justify-between gap-2">
                <Badge variant="secondary" className="font-mono text-xs">
                  #{i + 1}
                </Badge>
                <span className="text-xs font-semibold text-muted-foreground">{row.country}</span>
              </div>
              <p className="font-heading text-2xl font-bold tabular-nums tracking-tight">
                {formatCents(row.avg)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {row.count.toLocaleString()} reports · range {formatCents(row.min)} –{' '}
                {formatCents(row.max)}
              </p>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
                  style={{ width: `${widthPct}%` }}
                />
              </div>
            </div>
          )
        })}
      </CardContent>
      <div className="flex items-center gap-2 border-t bg-muted/20 px-6 py-3 text-xs text-muted-foreground">
        <TrendingUp className="h-3.5 w-3.5 shrink-0" aria-hidden />
        Use the full market table below to sort every country, not just the podium.
      </div>
    </Card>
  )
}
