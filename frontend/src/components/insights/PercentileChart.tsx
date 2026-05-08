import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { BarChart3 } from 'lucide-react'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

import { formatCents, formatCentsShort } from '../../features/insights/format'
import { usePercentiles } from '../../features/insights/hooks'

const SERIES = [
  { key: 'p25', label: 'P25', fill: 'hsl(var(--chart-1))' },
  { key: 'p50', label: 'P50', fill: 'hsl(var(--chart-2))' },
  { key: 'p75', label: 'P75', fill: 'hsl(var(--chart-3))' },
  { key: 'p90', label: 'P90', fill: 'hsl(var(--chart-4))' },
] as const

export function PercentileChart() {
  const { data, isPending, isError, error } = usePercentiles()

  return (
    <Card className="flex h-full flex-col overflow-hidden border-0 shadow-md ring-1 ring-black/5 dark:ring-white/10">
      <CardHeader className="border-b bg-muted/30 pb-4">
        <div className="flex gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <BarChart3 className="h-5 w-5" aria-hidden />
          </div>
          <div className="space-y-1">
            <CardTitle className="text-lg font-semibold">Pay distribution by country</CardTitle>
            <CardDescription className="text-sm leading-relaxed">
              P25–P90 bands per market — taller bars show where pay compresses or stretches.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-1 pt-6">
        {isPending ? (
          <Skeleton className="h-[360px] w-full" />
        ) : isError ? (
          <p className="text-sm text-destructive" role="alert">
            {error instanceof Error ? error.message : 'Could not load percentiles.'}
          </p>
        ) : !data?.length ? (
          <p className="text-sm text-muted-foreground">No percentile data yet.</p>
        ) : (
          <div className="h-[360px] w-full min-w-0 rounded-xl bg-muted/20 p-2 ring-1 ring-black/[0.04] dark:ring-white/10">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="country" tickLine={false} />
                <YAxis
                  tickFormatter={(v: number) => formatCentsShort(v)}
                  width={72}
                  tickLine={false}
                />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (!active || !payload?.length) return null
                    return (
                      <div className="rounded-md border bg-popover px-3 py-2 text-xs shadow-md">
                        <p className="mb-1 font-medium">{label}</p>
                        <ul className="space-y-1">
                          {payload.map((entry) => (
                            <li key={String(entry.name)} className="flex justify-between gap-4">
                              <span className="text-muted-foreground">{entry.name}</span>
                              <span className="tabular-nums">
                                {formatCents(entry.value as number)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )
                  }}
                />
                <Legend />
                {SERIES.map((s) => (
                  <Bar
                    key={s.key}
                    dataKey={s.key}
                    name={s.label}
                    fill={s.fill}
                    radius={[2, 2, 0, 0]}
                    maxBarSize={28}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
