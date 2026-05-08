import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { filterValueToSentinel, sentinelToFilterValue } from '../../features/employees/hooks'

const selectShell =
  'h-11 w-full min-w-0 justify-between rounded-xl border-border/80 bg-background/90 shadow-sm ring-1 ring-black/[0.04] transition-shadow hover:ring-black/[0.08] focus-visible:ring-2 focus-visible:ring-ring dark:bg-background/60 dark:ring-white/10 dark:hover:ring-white/15'

const selectList = 'max-h-72 min-w-[12rem]'

type EmployeesFilterToolbarProps = {
  country: string
  jobTitle: string
  search: string
  onCountryChange: (value: string) => void
  onJobTitleChange: (value: string) => void
  onSearchChange: (value: string) => void
  countryOptions: string[]
  jobTitleOptions: string[]
  optionsPending: boolean
}

export function EmployeesFilterToolbar({
  country,
  jobTitle,
  search,
  onCountryChange,
  onJobTitleChange,
  onSearchChange,
  countryOptions,
  jobTitleOptions,
  optionsPending,
}: EmployeesFilterToolbarProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end">
      <div className="grid w-full min-w-0 gap-2 sm:max-w-[220px]">
        <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Country
        </span>
        <Select
          value={filterValueToSentinel(country)}
          onValueChange={(v) => onCountryChange(sentinelToFilterValue(v ?? ''))}
          disabled={optionsPending}
        >
          <SelectTrigger className={selectShell}>
            <SelectValue placeholder="All countries">
              {country ? country : 'All countries'}
            </SelectValue>
          </SelectTrigger>
          <SelectContent className={selectList}>
            <SelectItem value={filterValueToSentinel('')}>All countries</SelectItem>
            {countryOptions.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid w-full min-w-0 gap-2 sm:min-w-[240px] sm:max-w-[320px] sm:flex-1">
        <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Job title
        </span>
        <Select
          key={`employee-job-title-${country || 'all'}`}
          value={filterValueToSentinel(jobTitle)}
          onValueChange={(v) => onJobTitleChange(sentinelToFilterValue(v ?? ''))}
          disabled={optionsPending}
        >
          <SelectTrigger className={selectShell}>
            <SelectValue placeholder="All titles">
              {jobTitle ? jobTitle : 'All titles'}
            </SelectValue>
          </SelectTrigger>
          <SelectContent className={selectList}>
            <SelectItem value={filterValueToSentinel('')}>All titles</SelectItem>
            {jobTitleOptions.map((t) => (
              <SelectItem key={t} value={t}>
                {t}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {!optionsPending && jobTitleOptions.length === 0 ? (
          <p className="text-xs text-amber-700 dark:text-amber-400">
            No job titles returned — check the API or seed data.
          </p>
        ) : null}
      </div>

      <div className="grid min-w-0 flex-1 gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Search
        </span>
        <Input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Name, email, role…"
          aria-label="Search employees"
          className="h-11 rounded-xl border-border/80 bg-background/90 shadow-sm ring-1 ring-black/[0.04] dark:bg-background/60"
        />
      </div>
    </div>
  )
}
