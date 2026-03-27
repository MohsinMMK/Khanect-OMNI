import { useRouter } from '@tanstack/react-router'
import { WarningCircle, LockSimple, XCircle } from '@phosphor-icons/react'
import { cn } from "@khanect/ui/lib/utils"

/**
 * Error boundary components for TanStack Router.
 * 
 * RootErrorComponent: Full-page fallback for unrecoverable errors.
 * AuthErrorComponent: Session resolution failures.
 * RouteErrorCard: In-page error within shell chrome.
 */

// Generate a correlation ID for error tracking
function generateCorrelationId(): string {
  return `err_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
}

interface RootErrorComponentProps {
  error?: Error
  reset?: () => void
}

// Global fallback for __root.tsx - catches unrecoverable errors
export function RootErrorComponent(_props: RootErrorComponentProps) {
  const correlationId = generateCorrelationId()
  
  return (
    <div className="min-h-svh flex items-center justify-center bg-background p-4">
      <div className="max-w-md w-full text-center">
        <WarningCircle className="size-12 text-destructive mx-auto mb-4" />
        <h1 className="text-xl font-semibold">Something went wrong</h1>
        <p className="text-sm text-muted-foreground mt-2">
          An unexpected error occurred. Reload the page or contact support.
        </p>
        <p className="font-mono text-xs text-muted-foreground mt-1">
          ID: {correlationId}
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className={cn(
            "mt-4 inline-flex items-center justify-center rounded-md px-4 py-2",
            "bg-primary text-primary-foreground text-sm font-medium",
            "hover:bg-primary/90 transition-colors"
          )}
        >
          Reload page
        </button>
      </div>
    </div>
  )
}

// Auth error component for _authenticated.tsx
export function AuthErrorComponent() {
  const router = useRouter()
  
  return (
    <div className="min-h-svh flex items-center justify-center bg-background p-4">
      <div className="max-w-sm w-full text-center">
        <LockSimple className="size-10 text-destructive mx-auto mb-3" />
        <h1 className="text-lg font-semibold">Session could not be loaded</h1>
        <p className="text-sm text-muted-foreground mt-2">
          Check your connection and try again.
        </p>
        <button
          type="button"
          onClick={() => router.invalidate()}
          className={cn(
            "mt-4 inline-flex items-center justify-center rounded-md px-4 py-2",
            "bg-primary text-primary-foreground text-sm font-medium",
            "hover:bg-primary/90 transition-colors"
          )}
        >
          Try again
        </button>
      </div>
    </div>
  )
}

// Not found component for 404s
export function NotFoundComponent() {
  const router = useRouter()
  
  return (
    <div className="min-h-svh flex items-center justify-center bg-background p-4">
      <div className="max-w-sm w-full text-center">
        <h1 className="text-xl font-semibold">Page not found</h1>
        <p className="text-sm text-muted-foreground mt-2">
          The page you&apos;re looking for doesn&apos;t exist.
        </p>
        <button
          type="button"
          onClick={() => router.navigate({ to: '/dashboard' as any, search: {} as any } as any)}
          className={cn(
            "mt-4 inline-flex items-center justify-center rounded-md px-4 py-2",
            "bg-primary text-primary-foreground text-sm font-medium",
            "hover:bg-primary/90 transition-colors"
          )}
        >
          Go to dashboard
        </button>
      </div>
    </div>
  )
}

interface RouteErrorCardProps {
  error: Error
  title?: string
}

// In-page error card for route-specific errors
export function RouteErrorCard({ error, title = "Error loading content" }: RouteErrorCardProps) {
  const router = useRouter()
  
  return (
    <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-6">
      <XCircle className="size-8 text-destructive mb-2" />
      <h2 className="text-base font-semibold text-destructive">{title}</h2>
      <p className="text-sm text-muted-foreground mt-1">
        {error.message || "An unexpected error occurred."}
      </p>
      <button
        type="button"
        onClick={() => router.history.back()}
        className="text-sm text-primary hover:underline mt-3"
      >
        Go back
      </button>
    </div>
  )
}
