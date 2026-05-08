import { Building2, Globe2, Users } from 'lucide-react'

import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

import { useCountryStats, useHeadcountByDepartment } from '../../features/insights/hooks'

function formatInt(n: number) {
  return new Intl.NumberFormat(undefined).format(n)
}

export function InsightsStatsStrip() {
  const country = useCountryStats()
  const headcount = useHeadcountByDepartment()

  const rows = country.data ?? []
  const totalEmployees = rows.reduce((sum, r) => sum + r.count, 0)
  const markets = rows.length
  const departments = headcount.data?.length ?? 0

  const loading = country.isPending || headcount.isPending

  const stats = [
    {
      label: 'Employees in dataset',
      value: formatInt(totalEmployees),
      hint: 'Across all markets below',
      icon: Users,
    },
    {
      label: 'Markets',
      value: formatInt(markets),
      hint: 'Countries with payroll data',
      icon: Globe2,
    },
    {
      label: 'Departments',
      value: formatInt(departments),
      hint: 'Teams in headcount rollup',
      icon: Building2,
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {loading
        ? [0, 1, 2].map((i) => (
            <Skeleton key={`ins-stat-${i}`} className="h-28 w-full rounded-2xl" />
          ))
        : stats.map(({ label, value, hint, icon: Icon }) => (
            <Card
              key={label}
              className="border-0 bg-gradient-to-br from-card to-muted/25 shadow-sm ring-1 ring-black/5 dark:from-card dark:to-muted/15 dark:ring-white/10"
            >
              <CardContent className="flex items-start gap-4 p-5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-600/10 text-emerald-800 dark:text-emerald-400">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <div className="min-w-0 space-y-0.5">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    {label}
                  </p>
                  <p className="font-heading text-3xl font-semibold tabular-nums tracking-tight">
                    {value}
                  </p>
                  <p className="text-xs text-muted-foreground">{hint}</p>
                </div>
              </CardContent>
            </Card>
          ))}
    </div>
  )
}
