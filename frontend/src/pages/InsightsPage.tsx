import { InsightsDeepDiveTabs } from '../components/insights/InsightsDeepDiveTabs'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export default function InsightsPage() {
  useDocumentTitle('Insights · Salary Management')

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
              Pulse, market tables, and distribution charts in one workspace — switch tabs to focus
              on executive summaries or deep analytics without losing cached data.
            </p>
          </div>
        </div>
      </header>

      <InsightsDeepDiveTabs />
    </main>
  )
}
