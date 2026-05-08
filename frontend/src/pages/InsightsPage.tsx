import { CountryStatsCard } from '../components/insights/CountryStatsCard'
import { HeadcountByDepartment } from '../components/insights/HeadcountByDepartment'
import { InsightsStatsStrip } from '../components/insights/InsightsStatsStrip'
import { JobTitleLookup } from '../components/insights/JobTitleLookup'
import { PercentileChart } from '../components/insights/PercentileChart'

export default function InsightsPage() {
  return (
    <main className="mx-auto max-w-7xl space-y-10 px-4 py-10 pb-20">
      <header className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-400">
          Analytics
        </p>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Salary insights
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Explore pay bands by country, compare a role in a specific market, and see how teams
              and distributions stack up — similar to what you see on salary comparison sites, backed
              by your live API data.
            </p>
          </div>
        </div>
      </header>

      <InsightsStatsStrip />

      <section className="space-y-4">
        <h2 className="text-sm font-semibold text-foreground">Market overview</h2>
        <CountryStatsCard />
      </section>

      <section className="space-y-4">
        <h2 className="text-sm font-semibold text-foreground">Role & location</h2>
        <JobTitleLookup />
      </section>

      <section className="space-y-4">
        <h2 className="text-sm font-semibold text-foreground">Distributions & teams</h2>
        <div className="grid gap-6 lg:grid-cols-2">
          <PercentileChart />
          <HeadcountByDepartment />
        </div>
      </section>
    </main>
  )
}
