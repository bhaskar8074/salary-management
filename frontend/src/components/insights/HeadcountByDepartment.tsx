import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { Building2 } from 'lucide-react'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

import { formatCents } from '../../features/insights/format'
import { useHeadcountByDepartment } from '../../features/insights/hooks'

/** Distinct bar fills rotating through theme chart tokens. */
const BAR_FILLS = [
  'hsl(var(--chart-1))',
  'hsl(var(--chart-2))',
  'hsl(var(--chart-3))',
  'hsl(var(--chart-4))',
  'hsl(var(--chart-5))',
]

export function HeadcountByDepartment() {
  const { data, isPending, isError, error } = useHeadcountByDepartment()

  return (
    <Card className="flex h-full flex-col overflow-hidden border-0 shadow-md ring-1 ring-black/5 dark:ring-white/10">
      <CardHeader className="border-b bg-muted/30 pb-4">
        <div className="flex gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Building2 className="h-5 w-5" aria-hidden />
          </div>
          <div className="space-y-1">
            <CardTitle className="text-lg font-semibold">Team size & pay mix</CardTitle>
            <CardDescription className="text-sm leading-relaxed">
              Horizontal bars show headcount; hover for average salary in that department.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-1 pt-6">
        {isPending ? (
          <Skeleton className="h-[360px] w-full" />
        ) : isError ? (
          <p className="text-sm text-destructive" role="alert">
            {error instanceof Error ? error.message : 'Could not load headcount.'}
          </p>
        ) : !data?.length ? (
          <p className="text-sm text-muted-foreground">No department breakdown yet.</p>
        ) : (
          <div className="h-[360px] w-full min-w-0 rounded-xl bg-muted/20 p-2 ring-1 ring-black/[0.04] dark:ring-white/10">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data}
                layout="vertical"
                margin={{ top: 8, right: 16, left: 8, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" horizontal={false} />
                <XAxis type="number" tickLine={false} allowDecimals={false} />
                <YAxis
                  type="category"
                  dataKey="department"
                  width={120}
                  tickLine={false}
                  tick={{ fontSize: 11 }}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.[0]) return null
                    const row = payload[0].payload as {
                      department: string
                      count: number
                      avg_salary: number
                    }
                    return (
                      <div className="rounded-md border bg-popover px-3 py-2 text-xs shadow-md">
                        <p className="mb-1 font-medium">{row.department}</p>
                        <p className="text-muted-foreground">
                          Headcount:{' '}
                          <span className="font-medium text-foreground">{row.count}</span>
                        </p>
                        <p className="text-muted-foreground">
                          Avg salary:{' '}
                          <span className="font-medium text-foreground">
                            {formatCents(row.avg_salary)}
                          </span>
                        </p>
                      </div>
                    )
                  }}
                />
                <Bar dataKey="count" name="Employees" radius={[0, 4, 4, 0]}>
                  {data.map((row, i) => (
                    <Cell
                      key={row.department}
                      fill={BAR_FILLS[i % BAR_FILLS.length] ?? 'hsl(var(--chart-1))'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
