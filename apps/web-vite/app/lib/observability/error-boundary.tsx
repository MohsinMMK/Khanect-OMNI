import React, { Component, type ReactNode, type ErrorInfo } from "react";
import { createLogger } from "./logging";
import { Button } from "@khanect/ui";
import { Alert, AlertDescription, AlertTitle } from "@khanect/ui";
import { TriangleAlertIcon } from "lucide-react";

const logger = createLogger("ErrorBoundary");

export interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

export interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorId: string | null;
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
    super(props);
    this.state = { hasError: false, error: null, errorId: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    // Generate error ID for support reference
    const errorId = `err_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    return { hasError: true, error, errorId };
  }

  override componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    // Log the error with sanitized context
    logger.error("React render error", error, {
      componentStack: errorInfo.componentStack,
      errorId: this.state.errorId,
    });

    // Call optional error handler
    this.props.onError?.(error, errorInfo);
  }

  private handleReload = (): void => {
    window.location.reload();
  };

  private handleGoHome = (): void => {
    window.location.href = "/";
  };

  override render(): ReactNode {
    if (this.state.hasError) {
      // Use custom fallback if provided
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default error UI - safe, no internal details
      return (
        <div className="flex min-h-screen items-center justify-center bg-background p-4">
          <div className="flex w-full max-w-md flex-col gap-6 rounded-xl border bg-card p-8 text-center shadow-sm">
            <div className="flex justify-center">
              <div className="flex size-16 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                <TriangleAlertIcon className="size-8" aria-hidden="true" />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <h1 className="text-2xl font-semibold tracking-tight">Something went wrong</h1>
              <p className="text-sm text-muted-foreground">
                Please try again or contact support if the problem persists.
              </p>
            </div>

            {this.state.errorId && (
              <Alert>
                <AlertTitle>Reference ID</AlertTitle>
                <AlertDescription>
                  <code className="font-mono text-xs">{this.state.errorId}</code>
                </AlertDescription>
              </Alert>
            )}

            <div className="flex flex-col justify-center gap-3 sm:flex-row">
              <Button onClick={this.handleReload}>Reload Page</Button>
              <Button variant="outline" onClick={this.handleGoHome}>
                Go to Dashboard
              </Button>
            </div>

            {import.meta.env.DEV && this.state.error && (
              <details className="rounded-lg border bg-destructive/5 p-4 text-left">
                <summary className="cursor-pointer font-medium text-destructive">
                  Development Error Details
                </summary>
                <pre className="mt-4 overflow-auto text-xs text-destructive">
                  {this.state.error.stack}
                </pre>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

/**
 * Simple error component for route-level error handling.
 */
export function RouteErrorComponent({ error }: { error: Error }): React.ReactElement {
  const errorId = `err_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  logger.error("Route error", error, { errorId });

  return (
    <div className="flex min-h-[400px] items-center justify-center p-4">
      <div className="text-center">
        <h2 className="mb-2 text-xl font-semibold">Unable to load this page</h2>
        <p className="mb-4 text-muted-foreground">
          There was a problem loading this content. Please try again.
        </p>
        <p className="text-sm text-muted-foreground">
          Reference: <code>{errorId}</code>
        </p>
      </div>
    </div>
  );
}

/**
 * Hook to create an error handler for async errors.
 */
export function useErrorHandler(context: string): (error: Error) => string {
  return (error: Error): string => {
    const errorId = logger.error(`[${context}] Async error`, error);
    return errorId;
  };
}
