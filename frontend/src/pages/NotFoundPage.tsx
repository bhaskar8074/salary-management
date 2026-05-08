import { Home, SearchX } from 'lucide-react'
import { Link } from 'react-router-dom'

import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export default function NotFoundPage() {
  return (
    <main className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-lg flex-col items-center justify-center gap-8 px-6 py-20 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-muted shadow-inner ring-1 ring-black/5 dark:ring-white/10">
        <SearchX className="h-10 w-10 text-muted-foreground" aria-hidden />
      </div>
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          404
        </p>
        <h1 className="font-heading text-3xl font-semibold tracking-tight">Page not found</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          That URL does not exist in this app. Head back to the directory or open salary insights.
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className={cn(buttonVariants({ variant: 'default' }), 'rounded-full gap-2')}
        >
          <Home className="h-4 w-4" />
          Employees
        </Link>
        <Link
          to="/insights"
          className={cn(buttonVariants({ variant: 'outline' }), 'rounded-full')}
        >
          Insights
        </Link>
      </div>
    </main>
  )
}
