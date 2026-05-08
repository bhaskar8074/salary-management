import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'

import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

import {
  emptyEmployeeFormValues,
  employeeToFormValues,
  formValuesToCreatePayload,
  formValuesToUpdatePayload,
} from '../../features/employees/form-mapper'
import {
  useCreateEmployee,
  useUpdateEmployee,
} from '../../features/employees/hooks'
import { EMPLOYMENT_TYPE_VALUES, EmployeeFormValuesSchema } from '../../features/employees/schema'
import type { EmployeeFormValues } from '../../features/employees/schema'
import type { Employee } from '../../features/employees/types'

const EMPLOYMENT_LABELS: Record<(typeof EMPLOYMENT_TYPE_VALUES)[number], string> = {
  full_time: 'Full time',
  part_time: 'Part time',
  contractor: 'Contractor',
}

type EmployeeFormProps = {
  employee?: Employee
  /** Called after a successful mutation. */
  onSuccess: () => void
}

export function EmployeeForm({ employee, onSuccess }: EmployeeFormProps) {
  const create = useCreateEmployee()
  const update = useUpdateEmployee()
  const submitting = create.isPending || update.isPending

  const defaults: EmployeeFormValues = employee
    ? employeeToFormValues(employee)
    : emptyEmployeeFormValues()

  const form = useForm<EmployeeFormValues>({
    resolver: zodResolver(EmployeeFormValuesSchema),
    defaultValues: defaults,
  })

  async function submit(values: EmployeeFormValues) {
    try {
      if (employee) {
        await update.mutateAsync({
          id: employee.id,
          payload: formValuesToUpdatePayload(values),
        })
      } else {
        await create.mutateAsync(formValuesToCreatePayload(values))
      }
      onSuccess()
    } catch {
      /* errors surfaced via interceptor + mutation onError toast */
    }
  }

  return (
    <Form {...form}>
      <form
        className="grid gap-4 sm:grid-cols-2"
        onSubmit={form.handleSubmit(submit)}
        noValidate
      >
        <FormField
          control={form.control}
          name="first_name"
          render={({ field, fieldState }) => (
            <FormItem className="sm:col-span-1">
              <FormLabel>First name</FormLabel>
              <FormControl>
                <Input {...field} autoComplete="given-name" />
              </FormControl>
              {fieldState.error ? (
                <p className="text-xs font-medium text-destructive" role="alert">
                  {fieldState.error.message}
                </p>
              ) : null}
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="last_name"
          render={({ field, fieldState }) => (
            <FormItem className="sm:col-span-1">
              <FormLabel>Last name</FormLabel>
              <FormControl>
                <Input {...field} autoComplete="family-name" />
              </FormControl>
              {fieldState.error ? (
                <p className="text-xs font-medium text-destructive" role="alert">
                  {fieldState.error.message}
                </p>
              ) : null}
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="email"
          render={({ field, fieldState }) => (
            <FormItem className="sm:col-span-2">
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input {...field} type="email" autoComplete="email" />
              </FormControl>
              {fieldState.error ? (
                <p className="text-xs font-medium text-destructive" role="alert">
                  {fieldState.error.message}
                </p>
              ) : null}
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="job_title"
          render={({ field, fieldState }) => (
            <FormItem className="sm:col-span-1">
              <FormLabel>Job title</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              {fieldState.error ? (
                <p className="text-xs font-medium text-destructive" role="alert">
                  {fieldState.error.message}
                </p>
              ) : null}
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="department"
          render={({ field, fieldState }) => (
            <FormItem className="sm:col-span-1">
              <FormLabel>Department</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              {fieldState.error ? (
                <p className="text-xs font-medium text-destructive" role="alert">
                  {fieldState.error.message}
                </p>
              ) : null}
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="country"
          render={({ field, fieldState }) => (
            <FormItem className="sm:col-span-1">
              <FormLabel>Country (ISO)</FormLabel>
              <FormControl>
                <Input {...field} maxLength={2} className="uppercase" />
              </FormControl>
              {fieldState.error ? (
                <p className="text-xs font-medium text-destructive" role="alert">
                  {fieldState.error.message}
                </p>
              ) : null}
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="currency"
          render={({ field, fieldState }) => (
            <FormItem className="sm:col-span-1">
              <FormLabel>Currency</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              {fieldState.error ? (
                <p className="text-xs font-medium text-destructive" role="alert">
                  {fieldState.error.message}
                </p>
              ) : null}
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="salary_dollars"
          render={({ field, fieldState }) => (
            <FormItem className="sm:col-span-1">
              <FormLabel>Annual salary (major units)</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  type="number"
                  min={1}
                  step={1000}
                  onChange={(e) => {
                    const val = Number(e.target.value)
                    field.onChange(Number.isFinite(val) ? val : Number.NaN)
                  }}
                  value={
                    typeof field.value === 'number' && Number.isFinite(field.value)
                      ? String(field.value)
                      : ''
                  }
                />
              </FormControl>
              {fieldState.error ? (
                <p className="text-xs font-medium text-destructive" role="alert">
                  {fieldState.error.message}
                </p>
              ) : null}
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="hire_date"
          render={({ field, fieldState }) => (
            <FormItem className="sm:col-span-1">
              <FormLabel>Hire date</FormLabel>
              <FormControl>
                <Input {...field} type="date" />
              </FormControl>
              {fieldState.error ? (
                <p className="text-xs font-medium text-destructive" role="alert">
                  {fieldState.error.message}
                </p>
              ) : null}
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="employment_type"
          render={({ field, fieldState }) => (
            <FormItem className="sm:col-span-2">
              <FormLabel>Employment type</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger className="w-full min-w-0 justify-between">
                    <SelectValue placeholder="Choose type" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {EMPLOYMENT_TYPE_VALUES.map((value) => (
                    <SelectItem key={value} value={value}>
                      {EMPLOYMENT_LABELS[value]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldState.error ? (
                <p className="text-xs font-medium text-destructive" role="alert">
                  {fieldState.error.message}
                </p>
              ) : null}
            </FormItem>
          )}
        />
        <div className="sm:col-span-2 flex justify-end gap-2 border-t pt-4">
          <Button type="submit" disabled={submitting}>
            {employee ? 'Save changes' : 'Create employee'}
          </Button>
        </div>
      </form>
    </Form>
  )
}
