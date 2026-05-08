import { ArrowLeftIcon, ArrowRightIcon } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

import type { Employee, EmployeesListResponse } from '../../features/employees/types'

const EMPLOYMENT_LABELS: Record<Employee['employment_type'], string> = {
  full_time: 'Full time',
  part_time: 'Part time',
  contractor: 'Contractor',
}

function formatSalary(cents: number, currency: string) {
  const code = currency.trim() || 'USD'
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: code,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(cents / 100)
  } catch {
    return `${(cents / 100).toFixed(0)} ${code}`
  }
}

type PaginationMeta = EmployeesListResponse['meta']

type EmployeeTableProps = {
  rows: Employee[]
  meta?: PaginationMeta | null
  showSkeleton?: boolean
  isFetching?: boolean
  perPage: number
  onPageChange: (page: number) => void
  onPerPageChange: (pageSize: number) => void
  onEdit: (employee: Employee) => void
  onDeleteClick: (employee: Employee) => void
}

const PER_PAGE_OPTIONS = [10, 25, 50, 100] as const

function EmployeeTableSkeleton() {
  return (
    <div className="space-y-2">
      {[0, 1, 2, 3, 4, 5, 6, 7].map((slot) => (
        <Skeleton key={`row-skeleton-${slot}`} className="h-11 w-full" />
      ))}
    </div>
  )
}

export function EmployeeTable({
  rows,
  meta,
  showSkeleton,
  isFetching,
  perPage,
  onPageChange,
  onPerPageChange,
  onEdit,
  onDeleteClick,
}: EmployeeTableProps) {
  if (showSkeleton && rows.length === 0) {
    return <EmployeeTableSkeleton />
  }

  const safeMeta = meta ?? {
    page: 1,
    per_page: perPage,
    total: rows.length,
    total_pages: 1,
  }
  const from = rows.length === 0 ? 0 : (safeMeta.page - 1) * safeMeta.per_page + 1
  const to = rows.length === 0 ? 0 : from + rows.length - 1

  return (
    <div className="space-y-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead className="hidden md:table-cell">Role</TableHead>
            <TableHead className="hidden lg:table-cell">Department</TableHead>
            <TableHead>Country</TableHead>
            <TableHead className="text-right">Salary</TableHead>
            <TableHead className="hidden sm:table-cell">Type</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody data-loading={isFetching ? 'true' : undefined}>
          {rows.map((emp) => (
            <TableRow key={emp.id}>
              <TableCell className="font-medium">{emp.full_name}</TableCell>
              <TableCell className="text-muted-foreground">{emp.email}</TableCell>
              <TableCell className="hidden md:table-cell">{emp.job_title}</TableCell>
              <TableCell className="hidden text-muted-foreground lg:table-cell">
                {emp.department}
              </TableCell>
              <TableCell>{emp.country}</TableCell>
              <TableCell className="text-right tabular-nums">
                {formatSalary(emp.salary_cents, emp.currency)}
              </TableCell>
              <TableCell className="hidden sm:table-cell">
                <Badge variant="secondary">{EMPLOYMENT_LABELS[emp.employment_type]}</Badge>
              </TableCell>
              <TableCell className="text-right">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="-mr-1"
                  onClick={() => onEdit(emp)}
                >
                  Edit
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-destructive hover:text-destructive"
                  onClick={() => onDeleteClick(emp)}
                >
                  Delete
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <div className="flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">
          {rows.length === 0
            ? 'No rows on this page.'
            : `Showing ${from}–${to} of ${safeMeta.total}`}
          {isFetching ? (
            <span className="ml-2 italic" aria-live="polite">
              Updating…
            </span>
          ) : null}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Per page</span>
            <Select
              value={String(perPage)}
              onValueChange={(value) => onPerPageChange(Number(value))}
            >
              <SelectTrigger size="sm" className="w-[92px] min-w-[92px] justify-between">
                <SelectValue placeholder={String(perPage)} />
              </SelectTrigger>
              <SelectContent>
                {PER_PAGE_OPTIONS.map((n) => (
                  <SelectItem key={n} value={String(n)}>
                    {n}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              disabled={safeMeta.page <= 1 || isFetching}
              onClick={() => onPageChange(safeMeta.page - 1)}
              aria-label="Previous page"
            >
              <ArrowLeftIcon />
            </Button>
            <span className="min-w-16 text-center text-xs tabular-nums text-muted-foreground">
              Page {safeMeta.page} / {safeMeta.total_pages === 0 ? 1 : safeMeta.total_pages}
            </span>
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              disabled={
                safeMeta.total_pages === 0 || safeMeta.page >= safeMeta.total_pages || isFetching
              }
              onClick={() => onPageChange(safeMeta.page + 1)}
              aria-label="Next page"
            >
              <ArrowRightIcon />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
