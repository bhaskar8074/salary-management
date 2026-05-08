import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { filterValueToSentinel, sentinelToFilterValue } from '../../features/employees/hooks'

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
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
      <div className="grid w-full min-w-0 gap-1.5 sm:max-w-[200px]">
        <span className="text-xs font-medium text-muted-foreground">Country</span>
        <Select
          value={filterValueToSentinel(country)}
          onValueChange={(v) => onCountryChange(sentinelToFilterValue(v ?? ''))}
          disabled={optionsPending}
        >
          <SelectTrigger className="w-full min-w-0 justify-between rounded-xl border-border/80 bg-background/80 shadow-sm">
            <SelectValue placeholder="All countries">
              {country ? country : 'All countries'}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={filterValueToSentinel('')}>All countries</SelectItem>
            {countryOptions.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid w-full min-w-0 gap-1.5 sm:max-w-[220px]">
        <span className="text-xs font-medium text-muted-foreground">Job title</span>
        <Select
          value={filterValueToSentinel(jobTitle)}
          onValueChange={(v) => onJobTitleChange(sentinelToFilterValue(v ?? ''))}
          disabled={optionsPending}
        >
          <SelectTrigger className="w-full min-w-0 justify-between rounded-xl border-border/80 bg-background/80 shadow-sm">
            <SelectValue placeholder="All titles">
              {jobTitle ? jobTitle : 'All titles'}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={filterValueToSentinel('')}>All titles</SelectItem>
            {jobTitleOptions.map((t) => (
              <SelectItem key={t} value={t}>
                {t}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid min-w-0 flex-1 gap-1.5">
        <span className="text-xs font-medium text-muted-foreground">Search</span>
        <Input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Name, email, role…"
          aria-label="Search employees"
          className="rounded-xl border-border/80 bg-background/80 shadow-sm"
        />
      </div>
    </div>
  )
}
