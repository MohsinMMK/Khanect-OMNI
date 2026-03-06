'use client'

import { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { AlertCircle } from '@/components/icons/phosphor'

export default function DashboardErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Log error without exposing sensitive information
    console.error('Dashboard error:', {
      name: error.name,
      message: error.message,
      digest: error.digest,
    })
  }, [error])

  return (
    <div className="flex min-h-[calc(100vh-var(--topnav-height))] items-center justify-center p-4">
      <div className="w-full max-w-md rounded-xl bg-card p-8 text-center shadow-sm border">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
          <AlertCircle className="h-6 w-6 text-destructive" />
        </div>
        <h2 className="text-lg font-semibold mb-2 text-card-foreground">
          Dashboard Error
        </h2>
        <p className="text-muted-foreground mb-6">
          We couldn&apos;t load this page. Please try again or navigate to a different section.
        </p>
        <div className="flex gap-3 justify-center">
          <Button onClick={reset} variant="default">
            Try Again
          </Button>
          <Button onClick={() => window.location.href = '/dashboard'} variant="outline">
            Dashboard
          </Button>
        </div>
        {error.digest && (
          <p className="mt-4 text-xs text-muted-foreground">
            Error ID: {error.digest}
          </p>
        )}
      </div>
    </div>
  )
}
