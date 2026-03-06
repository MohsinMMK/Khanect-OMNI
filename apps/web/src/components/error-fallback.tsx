'use client'

import { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { AlertCircle, RefreshCw } from '@/components/icons/phosphor'

interface ErrorFallbackProps {
  error: Error
  reset?: () => void
  title?: string
  description?: string
  showReset?: boolean
  className?: string
}

/**
 * Reusable error fallback component for use within components
 * Can be used with React Error Boundaries or as a standalone error display
 * 
 * @example
 * ```tsx
 * // With react-error-boundary
 * <ErrorBoundary FallbackComponent={ErrorFallback}>
 *   <MyComponent />
 * </ErrorBoundary>
 * 
 * // Standalone usage
 * <ErrorFallback 
 *   error={error} 
 *   reset={handleRetry}
 *   title="Failed to load data"
 * />
 * ```
 */
export function ErrorFallback({
  error,
  reset,
  title = 'Something went wrong',
  description = 'An unexpected error occurred. Please try again.',
  showReset = true,
  className = '',
}: ErrorFallbackProps) {
  useEffect(() => {
    // Log error without exposing sensitive information
    console.error('Component error:', {
      name: error.name,
      message: error.message,
    })
  }, [error])

  return (
    <div className={`flex items-center justify-center p-4 ${className}`}>
      <div className="w-full max-w-sm rounded-xl bg-card p-6 text-center shadow-sm border">
        <div className="mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-destructive/10">
          <AlertCircle className="h-5 w-5 text-destructive" />
        </div>
        <h3 className="text-base font-semibold mb-2 text-card-foreground">
          {title}
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          {description}
        </p>
        {showReset && reset && (
          <Button 
            onClick={reset} 
            variant="default"
            size="sm"
            className="gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            Try Again
          </Button>
        )}
      </div>
    </div>
  )
}

/**
 * Compact error fallback for inline use (e.g., in cards, lists)
 */
export function ErrorFallbackCompact({
  error,
  reset,
  title = 'Error',
  showReset = true,
  className = '',
}: ErrorFallbackProps) {
  useEffect(() => {
    console.error('Inline component error:', {
      name: error.name,
      message: error.message,
    })
  }, [error])

  return (
    <div className={`flex items-center gap-3 p-3 rounded-lg bg-destructive/5 border border-destructive/10 ${className}`}>
      <AlertCircle className="h-4 w-4 text-destructive flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-card-foreground">{title}</p>
        <p className="text-xs text-muted-foreground truncate">{error.message}</p>
      </div>
      {showReset && reset && (
        <Button 
          onClick={reset} 
          variant="ghost"
          size="sm"
          className="h-7 px-2 flex-shrink-0"
        >
          <RefreshCw className="h-3 w-3 mr-1" />
          Retry
        </Button>
      )}
    </div>
  )
}

/**
 * Skeleton error placeholder for use during initial loading errors
 */
export function ErrorPlaceholder({
  onRetry,
  message = 'Failed to load',
}: {
  onRetry?: () => void
  message?: string
}) {
  return (
    <div className="flex flex-col items-center justify-center p-8 rounded-xl bg-card border border-dashed">
      <AlertCircle className="h-8 w-8 text-muted-foreground/50 mb-3" />
      <p className="text-sm text-muted-foreground mb-3">{message}</p>
      {onRetry && (
        <Button onClick={onRetry} variant="outline" size="sm">
          <RefreshCw className="h-3 w-3 mr-2" />
          Retry
        </Button>
      )}
    </div>
  )
}

export default ErrorFallback
