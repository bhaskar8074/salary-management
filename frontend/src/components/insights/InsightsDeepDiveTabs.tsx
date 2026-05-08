import { useState } from 'react'

import { cn } from '@/lib/utils'

import { CountryStatsCard } from './CountryStatsCard'
import { HeadcountByDepartment } from './HeadcountByDepartment'
import { InsightsDistributionStrip } from './InsightsDistributionStrip'
import { InsightsMarketLeaders } from './InsightsMarketLeaders'
import { InsightsPayDynamics } from './InsightsPayDynamics'
import { InsightsStatsStrip } from './InsightsStatsStrip'
import { JobTitleLookup } from './JobTitleLookup'
import { PercentileChart } from './PercentileChart'

const TABS = [
  { id: 'pulse' as const, label: 'Pulse' },
  { id: 'markets' as const, label: 'Markets' },
  { id: 'models' as const, label: 'Charts & cohort' },
]

export function InsightsDeepDiveTabs() {
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>('pulse')

  return (
    <div className="space-y-6">
      <div
        className="flex flex-wrap gap-1 rounded-full border bg-muted/40 p-1 shadow-inner ring-1 ring-black/[0.04] dark:bg-muted/20 dark:ring-white/10"
        role="tablist"
        aria-label="Insights sections"
      >
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            className={cn(
              'relative rounded-full px-4 py-2 text-sm font-medium transition-all',
              tab === t.id
                ? 'bg-background text-foreground shadow-sm ring-1 ring-black/5 dark:bg-card dark:ring-white/10'
                : 'text-muted-foreground hover:text-foreground',
            )}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'pulse' ? (
        <div className="space-y-8 animate-in fade-in-0 duration-300">
          <InsightsStatsStrip />
          <div className="grid gap-6 lg:grid-cols-2">
            <InsightsMarketLeaders />
            <InsightsPayDynamics />
          </div>
          <InsightsDistributionStrip />
          <JobTitleLookup />
        </div>
      ) : null}

      {tab === 'markets' ? (
        <div className="animate-in fade-in-0 duration-300">
          <CountryStatsCard />
        </div>
      ) : null}

      {tab === 'models' ? (
        <div className="space-y-8 animate-in fade-in-0 duration-300">
          <div className="grid gap-6 lg:grid-cols-2">
            <PercentileChart />
            <HeadcountByDepartment />
          </div>
          <JobTitleLookup />
        </div>
      ) : null}
    </div>
  )
}
