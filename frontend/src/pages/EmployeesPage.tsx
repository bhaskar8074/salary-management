import { Users } from 'lucide-react'
import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

import { DeleteConfirmDialog } from '../components/employees/DeleteConfirmDialog'
import { EmployeeForm } from '../components/employees/EmployeeForm'
import { EmployeesFilterToolbar } from '../components/employees/EmployeeFilters'
import { EmployeeTable } from '../components/employees/EmployeeTable'
import {
  useEmployeeFilterOptions,
  useEmployees,
} from '../features/employees/hooks'
import type { Employee } from '../features/employees/types'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export default function EmployeesPage() {
  useDocumentTitle('Employees · Salary Management')
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(25)
  const [country, setCountry] = useState('')
  const [jobTitle, setJobTitle] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const debouncedSearch = useDebouncedValue(searchInput, 300)

  const [createOpen, setCreateOpen] = useState(false)
  const [createFormKey, setCreateFormKey] = useState(0)
  const [editing, setEditing] = useState<Employee | null>(null)
  const [deleting, setDeleting] = useState<Employee | null>(null)

  useEffect(() => {
    setPage(1)
  }, [country, jobTitle, debouncedSearch, perPage])

  const listQuery = useEmployees({
    page,
    per_page: perPage,
    country: country || undefined,
    job_title: jobTitle || undefined,
    search: debouncedSearch || undefined,
  })

  const filterOptions = useEmployeeFilterOptions(country || undefined)

  const rows = listQuery.data?.data ?? []
  const meta = listQuery.data?.meta
  const total = meta?.total ?? 0
  const filtersActive = !!(country || jobTitle || debouncedSearch)
  const showSkeleton = listQuery.isPending && !listQuery.data
  const hasListData = Boolean(listQuery.data)
  const showGlobalEmpty =
    hasListData && total === 0 && !filtersActive && !showSkeleton && !listQuery.isError
  const showFilteredEmpty =
    hasListData && total === 0 && filtersActive && !showSkeleton && !listQuery.isError

  return (
    <main className="mx-auto max-w-7xl space-y-8 px-4 py-10 pb-20">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-400">
            Directory
          </p>
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-md">
              <Users className="h-6 w-6" aria-hidden />
            </div>
            <div className="space-y-2">
              <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
                People & payroll
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                Search and filter your roster like a modern HR directory — edit records, sort markets,
                and keep salary data aligned with the API.
              </p>
            </div>
          </div>
        </div>
        <Button
          type="button"
          className="h-11 shrink-0 rounded-full bg-emerald-600 px-6 font-semibold text-white shadow-md hover:bg-emerald-700"
          onClick={() => setCreateOpen(true)}
        >
          Add employee
        </Button>
      </header>

      <Card className="overflow-hidden border-0 shadow-md ring-1 ring-black/5 dark:ring-white/10">
        <CardHeader className="border-b bg-muted/25">
          <CardTitle className="text-lg font-semibold">Find people</CardTitle>
          <CardDescription>
            Narrow by country or role, then search by name or email — filters use live aggregated
            facets from your data.
          </CardDescription>
          <EmployeesFilterToolbar
            country={country}
            jobTitle={jobTitle}
            search={searchInput}
            countryOptions={filterOptions.data?.countries ?? []}
            jobTitleOptions={filterOptions.data?.jobTitles ?? []}
            optionsPending={filterOptions.isPending}
            onCountryChange={(value) => {
              setCountry(value)
              setJobTitle('')
            }}
            onJobTitleChange={(value) => {
              setJobTitle(value)
            }}
            onSearchChange={setSearchInput}
          />
        </CardHeader>
        <CardContent className="bg-card/50 pt-6">
          {listQuery.isError ? (
            <p className="rounded-lg border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive">
              {listQuery.error instanceof Error
                ? listQuery.error.message
                : 'Could not load employees.'}
            </p>
          ) : showGlobalEmpty ? (
            <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-muted-foreground/25 bg-muted/20 py-16 text-center">
              <div className="space-y-1">
                <p className="text-sm font-medium">No employees yet</p>
                <p className="max-w-md text-xs text-muted-foreground">
                  Seed the database or create the first payroll record from here.
                </p>
              </div>
              <Button
                type="button"
                className="rounded-full bg-emerald-600 px-6 font-semibold text-white hover:bg-emerald-700"
                onClick={() => setCreateOpen(true)}
              >
                Add employee
              </Button>
            </div>
          ) : showFilteredEmpty ? (
            <p className="rounded-lg bg-muted/40 px-4 py-12 text-center text-sm text-muted-foreground">
              No matching employees — try widening filters or search.
            </p>
          ) : (
            <EmployeeTable
              rows={rows}
              meta={meta}
              showSkeleton={showSkeleton}
              isFetching={listQuery.isFetching}
              perPage={perPage}
              onPerPageChange={setPerPage}
              onPageChange={setPage}
              onEdit={(emp) => setEditing(emp)}
              onDeleteClick={(emp) => setDeleting(emp)}
            />
          )}
        </CardContent>
      </Card>

      <Dialog
        open={createOpen}
        onOpenChange={(open) => {
          setCreateOpen(open)
          if (open) {
            setCreateFormKey((k) => k + 1)
          }
        }}
      >
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg" showCloseButton>
          <DialogHeader>
            <DialogTitle>New employee</DialogTitle>
            <DialogDescription>Add an employee matching backend validation rules.</DialogDescription>
          </DialogHeader>
          <EmployeeForm key={createFormKey} onSuccess={() => setCreateOpen(false)} />
        </DialogContent>
      </Dialog>

      <Dialog open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg" showCloseButton>
          {editing ? (
            <>
              <DialogHeader>
                <DialogTitle>Edit {editing.full_name}</DialogTitle>
                <DialogDescription>Updates apply instantly after saving.</DialogDescription>
              </DialogHeader>
              <EmployeeForm employee={editing} onSuccess={() => setEditing(null)} />
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        employee={deleting}
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
      />
    </main>
  )
}
