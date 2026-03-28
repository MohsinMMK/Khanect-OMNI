import React, { Component, type ReactNode, type ErrorInfo } from 'react'
import { createLogger } from './logging'

const logger = createLogger('ErrorBoundary')

export interface ErrorBoundaryProps {
  children: ReactNode
  fallback?: ReactNode
  onError?: (error: Error, errorInfo: ErrorInfo) => void
}

export interface ErrorBoundaryState {
  hasError: boolean
  error: Error | null
  errorId: string | null
}

/**
 * Error Boundary component for catching React render errors.
 *
 * Provides a safe fallback UI and logs errors without exposing
 * internal details to users (DPDP compliant).
 *
 * @example
 * <ErrorBoundary fallback={<ErrorPage />}>
 *   <App />
 * </ErrorBoundary>
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false, error: null, errorId: null }
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    // Generate error ID for support reference
    const errorId = `err_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    return { hasError: true, error, errorId }
  }

  override componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    // Log the error with sanitized context
    logger.error('React render error', error, {
      componentStack: errorInfo.componentStack,
      errorId: this.state.errorId,
    })

    // Call optional error handler
    this.props.onError?.(error, errorInfo)
  }

  private handleReload = (): void => {
    window.location.reload()
  }

  private handleGoHome = (): void => {
    window.location.href = '/'
  }

  override render(): ReactNode {
    if (this.state.hasError) {
      // Use custom fallback if provided
      if (this.props.fallback) {
        return this.props.fallback
      }

      // Default error UI - safe, no internal details
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
          <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
            <div className="mb-6">
              <svg
                className="mx-auto h-16 w-16 text-red-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>

            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              Something went wrong
            </h1>

            <p className="text-gray-600 mb-6">
              We apologize for the inconvenience. Please try again or contact support
              if the problem persists.
            </p>

            {this.state.errorId && (
              <div className="mb-6 p-3 bg-gray-100 rounded text-sm">
                <p className="text-gray-500">Reference ID:</p>
                <code className="text-gray-700 font-mono">{this.state.errorId}</code>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={this.handleReload}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Reload Page
              </button>

              <button
                onClick={this.handleGoHome}
                className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Go to Dashboard
              </button>
            </div>

            {import.meta.env.DEV && this.state.error && (
              <div className="mt-8 text-left">
                <details className="bg-red-50 rounded-lg p-4">
                  <summary className="text-red-800 font-medium cursor-pointer">
                    Development Error Details
                  </summary>
                  <pre className="mt-4 text-xs text-red-700 overflow-auto">
                    {this.state.error.stack}
                  </pre>
                </details>
              </div>
            )}
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

/**
 * Simple error component for route-level error handling.
 */
export function RouteErrorComponent({ error }: { error: Error }): React.ReactElement {
  const errorId = `err_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

  logger.error('Route error', error, { errorId })

  return (
    <div className="min-h-[400px] flex items-center justify-center p-4">
      <div className="text-center">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">
          Unable to load this page
        </h2>
        <p className="text-gray-600 mb-4">
          There was a problem loading this content. Please try again.
        </p>
        <p className="text-sm text-gray-500">
          Reference: <code>{errorId}</code>
        </p>
      </div>
    </div>
  )
}

/**
 * Hook to create an error handler for async errors.
 */
export function useErrorHandler(context: string): (error: Error) => string {
  return (error: Error): string => {
    const errorId = logger.error(`[${context}] Async error`, error)
    return errorId
  }
}
