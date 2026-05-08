import { Component, type ErrorInfo, type ReactNode } from 'react'

import { Button } from '@/components/ui/button'

type Props = { children: ReactNode }

type State = { hasError: boolean; message: string }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Something went wrong' }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary:', error, info.componentStack)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto flex min-h-[50vh] max-w-lg flex-col items-center justify-center gap-6 px-6 py-16 text-center">
          <div className="space-y-2">
            <h1 className="font-heading text-2xl font-semibold tracking-tight">We hit a snag</h1>
            <p className="text-sm text-muted-foreground">
              The app crashed while rendering this screen. You can try again — if it keeps happening,
              check the browser console for details.
            </p>
            {this.state.message ? (
              <pre className="mt-4 max-h-32 overflow-auto rounded-lg bg-muted p-3 text-left text-xs text-muted-foreground">
                {this.state.message}
              </pre>
            ) : null}
          </div>
          <Button
            type="button"
            onClick={() => this.setState({ hasError: false, message: '' })}
            className="rounded-full"
          >
            Try again
          </Button>
        </div>
      )
    }

    return this.props.children
  }
}
