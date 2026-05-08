import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

import { useDestroyEmployee } from '../../features/employees/hooks'
import type { Employee } from '../../features/employees/types'

type DeleteConfirmDialogProps = {
  employee: Employee | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function DeleteConfirmDialog({
  employee,
  open,
  onOpenChange,
}: DeleteConfirmDialogProps) {
  const destroy = useDestroyEmployee()

  async function confirm() {
    if (!employee) return
    try {
      await destroy.mutateAsync(employee.id)
      onOpenChange(false)
    } catch {
      /* toast handled in mutation */
    }
  }

  const name = employee?.full_name ?? 'this employee'

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" showCloseButton>
        <DialogHeader>
          <DialogTitle>Delete employee?</DialogTitle>
          <DialogDescription>
            This permanently removes{' '}
            <span className="font-medium text-foreground">{name}</span> from payroll. This action cannot
            be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="-mx-4 sm:justify-between">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={!employee || destroy.isPending}
            onClick={() => void confirm()}
          >
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
