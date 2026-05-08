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
    <Card>
      <CardHeader>
        <CardTitle>Salary percentiles by country</CardTitle>
        <CardDescription>
          Distribution shape per country — values are full currency amounts (from cents in the API).
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isPending ? (
          <Skeleton className="h-[360px] w-full" />
        ) : isError ? (
          <p className="text-sm text-destructive" role="alert">
            {error instanceof Error ? error.message : 'Could not load percentiles.'}
          </p>
        ) : !data?.length ? (
          <p className="text-sm text-muted-foreground">No percentile data yet.</p>
        ) : (
          <div className="h-[360px] w-full min-w-0">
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
