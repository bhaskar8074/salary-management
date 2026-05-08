import { CountryStatsCard } from '../components/insights/CountryStatsCard'
import { HeadcountByDepartment } from '../components/insights/HeadcountByDepartment'
import { JobTitleLookup } from '../components/insights/JobTitleLookup'
import { PercentileChart } from '../components/insights/PercentileChart'

export default function InsightsPage() {
  return (
    <main className="mx-auto max-w-7xl space-y-10 px-4 py-8 pb-16">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">Insights</h1>
        <p className="text-sm text-muted-foreground">
          Aggregations from the backend salary insights service, with interactive charts.
        </p>
      </div>

      <CountryStatsCard />

      <JobTitleLookup />

      <div className="grid gap-6 lg:grid-cols-2">
        <PercentileChart />
        <HeadcountByDepartment />
      </div>
    </main>
  )
}
