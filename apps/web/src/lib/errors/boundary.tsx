/**
 * Error Boundary Components
 * 
 * Provides standardized error boundaries for different error scenarios:
 * - API errors (4xx, 5xx) with different UI
 * - Client errors (React rendering errors)
 * - Retry functionality
 * - Consistent error UI using design system
 */

'use client';

import React, { Component, ReactNode, ErrorInfo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import type { AppError, ErrorCategory, ErrorSeverity, ErrorDisplayProps } from './types';
import { createAppError, getErrorDisplayTitle, getSuggestedAction, ERROR_SEVERITY_CONFIG, ERROR_CATEGORY_TITLES } from './messages';
import { formatCorrelationIdForDisplay } from './correlation';

// Icons as inline SVGs to avoid extra dependencies
const Icons = {
  AlertOctagon: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 9v4"/><path d="M12 17h.01"/><path d="M3.34 17h17.32a2 2 0 0 0 1.73-3L13.73 3.36a2 2 0 0 0-3.46 0L1.61 14a2 2 0 0 0 1.73 3Z"/>
    </svg>
  ),
  AlertCircle: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/>
    </svg>
  ),
  AlertTriangle: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>
    </svg>
  ),
  Info: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>
    </svg>
  ),
  RefreshCw: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M3 21v-5h5"/>
    </svg>
  ),
  Home: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
    </svg>
  ),
  ArrowLeft: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>
    </svg>
  ),
};

/**
 * Props for the AppErrorBoundary component
 */
interface AppErrorBoundaryProps {
  /** Child components */
  children: ReactNode;
  /** Custom fallback UI (optional) */
  fallback?: ReactNode;
  /** Callback when error is caught */
  onError?: (error: AppError, errorInfo: ErrorInfo) => void;
  /** Callback when error is reset */
  onReset?: () => void;
  /** Whether to show retry button */
  showRetry?: boolean;
  /** Whether to show home button */
  showHome?: boolean;
  /** Custom reset keys - boundary resets when these change */
  resetKeys?: Array<string | number>;
  /** Whether this is a global error boundary */
  isGlobal?: boolean;
  /** Compact mode for inline error boundaries */
  compact?: boolean;
}

/**
 * State for the AppErrorBoundary component
 */
interface AppErrorBoundaryState {
  hasError: boolean;
  error: AppError | null;
  errorInfo: ErrorInfo | null;
  isRetrying: boolean;
}

/**
 * React Error Boundary component with standardized error handling
 */
export class AppErrorBoundary extends Component<AppErrorBoundaryProps, AppErrorBoundaryState> {
  constructor(props: AppErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      isRetrying: false,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<AppErrorBoundaryState> {
    return {
      hasError: true,
      error: createAppError(error, { category: 'render' }),
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    const appError = createAppError(error, { category: 'render' });
    
    // Log error safely (without PII)
    this.logError(appError, errorInfo);
    
    this.setState({ errorInfo });
    
    if (this.props.onError) {
      this.props.onError(appError, errorInfo);
    }
  }

  componentDidUpdate(prevProps: AppErrorBoundaryProps) {
    // Reset error state when resetKeys change
    if (this.state.hasError && this.props.resetKeys) {
      const hasResetKeyChanged = this.props.resetKeys.some(
        (key, index) => key !== prevProps.resetKeys?.[index]
      );
      
      if (hasResetKeyChanged) {
        this.handleReset();
      }
    }
  }

  private logError(error: AppError, errorInfo: ErrorInfo) {
    // Safe logging - no PII
    console.error('[AppErrorBoundary]', {
      code: error.code,
      category: error.category,
      severity: error.severity,
      correlationId: error.correlationId,
      componentStack: errorInfo.componentStack?.split('\n').slice(0, 5).join('\n'),
    });
  }

  private handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      isRetrying: false,
    });
    
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  private handleRetry = async () => {
    this.setState({ isRetrying: true });
    
    // Small delay to show retry state
    await new Promise(resolve => setTimeout(resolve, 500));
    
    this.handleReset();
  };

  render() {
    const { hasError, error, isRetrying } = this.state;
    const { fallback, children, showRetry = true, showHome = true, isGlobal = false, compact = false } = this.props;

    if (!hasError || !error) {
      return children;
    }

    // Custom fallback takes precedence
    if (fallback) {
      return fallback;
    }

    return (
      <ErrorDisplay
        error={error}
        showRetry={showRetry && error.retryable}
        onRetry={this.handleRetry}
        showHome={showHome}
        isGlobal={isGlobal}
        compact={compact}
        isRetrying={isRetrying}
      />
    );
  }
}

/**
 * Error Display Component
 * 
 * Displays error information with consistent UI across the application
 */
export function ErrorDisplay({
  error,
  showRetry = true,
  onRetry,
  showHome = true,
  isGlobal = false,
  compact = false,
  isRetrying = false,
}: ErrorDisplayProps & { isGlobal?: boolean; isRetrying?: boolean }): React.ReactElement {
  const title = getErrorDisplayTitle(error.category, error.severity);
  const suggestion = getSuggestedAction(error);
  const severityConfig = ERROR_SEVERITY_CONFIG[error.severity];
  const displayCorrelationId = formatCorrelationIdForDisplay(error.correlationId);
  
  // Get appropriate icon
  const IconComponent = Icons[severityConfig.icon as keyof typeof Icons] || Icons.AlertCircle;
  
  // Color classes based on severity
  const colorClasses = {
    critical: 'text-red-600 border-red-200 bg-red-50 dark:bg-red-950/20 dark:border-red-900',
    error: 'text-red-500 border-red-200 bg-red-50 dark:bg-red-950/20 dark:border-red-900',
    warning: 'text-amber-500 border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-900',
    info: 'text-blue-500 border-blue-200 bg-blue-50 dark:bg-blue-950/20 dark:border-blue-900',
  }[error.severity];

  const iconBgClasses = {
    critical: 'bg-red-100 dark:bg-red-900/30',
    error: 'bg-red-100 dark:bg-red-900/30',
    warning: 'bg-amber-100 dark:bg-amber-900/30',
    info: 'bg-blue-100 dark:bg-blue-900/30',
  }[error.severity];

  if (compact) {
    return (
      <div className={`rounded-lg border p-4 ${colorClasses}`}>
        <div className="flex items-start gap-3">
          <div className={`rounded-full p-2 ${iconBgClasses}`}>
            <IconComponent />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-medium text-sm">{title}</h4>
            <p className="text-sm mt-1 opacity-90">{error.message}</p>
            {showRetry && onRetry && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onRetry}
                disabled={isRetrying}
                className="mt-2 h-8"
              >
                <Icons.RefreshCw />
                <span className="ml-2">{isRetrying ? 'Retrying...' : 'Try Again'}</span>
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex min-h-[400px] items-center justify-center p-4 ${isGlobal ? 'min-h-screen' : ''}`}>
      <Card className="w-full max-w-md">
        <CardHeader className="text-center pb-4">
          <div className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full ${iconBgClasses}`}>
            <div className={severityConfig.color}>
              <IconComponent />
            </div>
          </div>
          <CardTitle className="text-xl">{title}</CardTitle>
          <CardDescription className="text-base mt-2">
            {error.message}
          </CardDescription>
        </CardHeader>
        
        <CardContent className="text-center">
          <p className="text-muted-foreground text-sm">
            {suggestion}
          </p>
          
          {error.statusCode && (
            <div className="mt-4 inline-flex items-center rounded-full bg-muted px-3 py-1 text-xs font-medium">
              Status: {error.statusCode}
            </div>
          )}
        </CardContent>
        
        <CardFooter className="flex justify-center gap-3 pt-2">
          {showRetry && error.retryable && onRetry && (
            <Button 
              onClick={onRetry} 
              disabled={isRetrying}
              className="min-w-[100px]"
            >
              <Icons.RefreshCw />
              <span className="ml-2">{isRetrying ? 'Retrying...' : 'Try Again'}</span>
            </Button>
          )}
          
          {showHome && (
            <Button 
              variant="outline" 
              onClick={() => window.location.href = '/'}
              className="min-w-[100px]"
            >
              <Icons.Home />
              <span className="ml-2">Go Home</span>
            </Button>
          )}
          
          {!showRetry && !showHome && (
            <Button 
              variant="outline" 
              onClick={() => window.history.back()}
              className="min-w-[100px]"
            >
              <Icons.ArrowLeft />
              <span className="ml-2">Go Back</span>
            </Button>
          )}
        </CardFooter>
        
        <div className="px-6 pb-6 text-center">
          <p className="text-xs text-muted-foreground">
            Support ID: <code className="rounded bg-muted px-1 py-0.5 font-mono">{displayCorrelationId}</code>
          </p>
        </div>
      </Card>
    </div>
  );
}

/**
 * API Error Boundary
 * 
 * Specialized boundary for API-related errors with retry support
 */
export class ApiErrorBoundary extends Component<
  Omit<AppErrorBoundaryProps, 'isGlobal'> & { endpoint?: string },
  AppErrorBoundaryState
> {
  constructor(props: AppErrorBoundaryProps & { endpoint?: string }) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      isRetrying: false,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<AppErrorBoundaryState> {
    return {
      hasError: true,
      error: createAppError(error, { category: 'api' }),
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    const appError = createAppError(error, { category: 'api' });
    
    console.error('[ApiErrorBoundary]', {
      endpoint: (this.props as { endpoint?: string }).endpoint,
      code: appError.code,
      correlationId: appError.correlationId,
      componentStack: errorInfo.componentStack?.split('\n').slice(0, 3).join('\n'),
    });
    
    this.setState({ errorInfo });
    
    if (this.props.onError) {
      this.props.onError(appError, errorInfo);
    }
  }

  private handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      isRetrying: false,
    });
    
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  render() {
    const { hasError, error } = this.state;
    const { fallback, children } = this.props;

    if (!hasError || !error) {
      return children;
    }

    if (fallback) {
      return fallback;
    }

    return (
      <ErrorDisplay
        error={error}
        showRetry={error.retryable}
        onRetry={this.handleReset}
        showHome={true}
        compact={false}
      />
    );
  }
}

/**
 * Inline Error Component
 * 
 * For displaying errors inline without a full error boundary
 */
export function InlineError({
  error,
  onRetry,
  compact = true,
}: {
  error: AppError | Error | string;
  onRetry?: () => void;
  compact?: boolean;
}): React.ReactElement {
  const appError = error instanceof Error 
    ? createAppError(error)
    : typeof error === 'string'
    ? createAppError(new Error(error))
    : error;

  return (
    <ErrorDisplay
      error={appError}
      showRetry={!!onRetry && appError.retryable}
      onRetry={onRetry}
      showHome={false}
      compact={compact}
    />
  );
}

/**
 * Section Error Boundary
 * 
 * For wrapping specific sections of the page with error isolation
 */
export function SectionErrorBoundary({
  children,
  title = 'Section',
  onError,
}: {
  children: ReactNode;
  title?: string;
  onError?: (error: AppError) => void;
}): React.ReactElement {
  return (
    <AppErrorBoundary
      onError={(error) => onError?.(error)}
      showHome={false}
      compact={false}
      fallback={undefined}
    >
      {children}
    </AppErrorBoundary>
  );
}

/**
 * Async Error Handler
 * 
 * Hook-like function for handling async errors outside of error boundaries
 */
export function handleAsyncError(
  error: unknown,
  options?: {
    log?: boolean;
    notify?: boolean;
    context?: Record<string, unknown>;
  }
): AppError {
  const appError = createAppError(error, { context: options?.context });
  
  if (options?.log !== false) {
    console.error('[AsyncError]', {
      code: appError.code,
      category: appError.category,
      correlationId: appError.correlationId,
    });
  }
  
  return appError;
}

export default AppErrorBoundary;
