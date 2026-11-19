import React, { Component, type ReactNode, type ErrorInfo } from "react";
import { createLogger } from "./logging";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
  Card,
  CardPanel,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@khanect/ui";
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
          <Card className="w-full max-w-md">
            <CardPanel className="flex flex-col gap-6">
              <Empty className="px-0 py-0 md:py-0">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <TriangleAlertIcon aria-hidden="true" className="text-destructive" />
                  </EmptyMedia>
                  <EmptyTitle role="heading" aria-level={1}>
                    Something went wrong
                  </EmptyTitle>
                  <EmptyDescription>
                    Please try again or contact support if the problem persists.
                  </EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                  <div className="flex flex-col justify-center gap-3 sm:flex-row">
                    <Button onClick={this.handleReload}>Reload Page</Button>
                    <Button variant="outline" onClick={this.handleGoHome}>
                      Go to Dashboard
                    </Button>
                  </div>
                </EmptyContent>
              </Empty>

              {this.state.errorId && (
                <Alert>
                  <AlertTitle>Reference ID</AlertTitle>
                  <AlertDescription>
                    <code>{this.state.errorId}</code>
                  </AlertDescription>
                </Alert>
              )}

              {import.meta.env.DEV && this.state.error && (
                <Alert variant="error">
                  <AlertDescription>
                    <details>
                      <summary className="cursor-pointer font-medium text-destructive">
                        Development Error Details
                      </summary>
                      <pre className="mt-4 overflow-auto text-xs text-destructive">
                        {this.state.error.stack}
                      </pre>
                    </details>
                  </AlertDescription>
                </Alert>
              )}
            </CardPanel>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}

/**
 * Simple error component for route-level error handling.
 */
export function RouteErrorComponent({ error }: { error: unknown }): React.ReactElement {
  const errorId = `err_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  logger.error("Route error", error instanceof Error ? error : new Error(String(error)), { errorId });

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
