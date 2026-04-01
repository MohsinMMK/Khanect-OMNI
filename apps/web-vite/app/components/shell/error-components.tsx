import { useRouter } from "@tanstack/react-router";
import { WarningCircle, LockSimple, XCircle } from "@phosphor-icons/react";
import { cn } from "@khanect/ui";

/**
 * Error boundary components for TanStack Router.
 *
 * RootErrorComponent: Full-page fallback for unrecoverable errors.
 * AuthErrorComponent: Session resolution failures.
 * RouteErrorCard: In-page error within shell chrome.
 */

// Generate a correlation ID for error tracking
function generateCorrelationId(): string {
  return `err_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

interface RootErrorComponentProps {
  error?: Error;
  reset?: () => void;
}

// Global fallback for __root.tsx - catches unrecoverable errors
export function RootErrorComponent(_props: RootErrorComponentProps) {
  const correlationId = generateCorrelationId();

  return (
    <div className="min-h-svh flex items-center justify-center bg-background p-4">
      <div className="max-w-md w-full text-center">
        <WarningCircle className="size-12 text-destructive mx-auto mb-4" />
        <h1 className="text-xl font-semibold">Something went wrong</h1>
        <p className="text-sm text-muted-foreground mt-2">
          An unexpected error occurred. Reload the page or contact support.
        </p>
        <p className="font-mono text-xs text-muted-foreground mt-1">ID: {correlationId}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className={cn(
            "mt-4 inline-flex items-center justify-center rounded-md px-4 py-2",
            "bg-primary text-primary-foreground text-sm font-medium",
            "hover:bg-primary/90 transition-colors",
          )}
        >
          Reload page
        </button>
      </div>
    </div>
  );
}

// Auth error component for _authenticated.tsx
interface AuthErrorComponentProps {
  error?: Error;
}

export function AuthErrorComponent({ error }: AuthErrorComponentProps) {
  const router = useRouter();

  // Check if this is a configuration error
  const isConfigError = error?.message?.includes("Supabase configuration missing");
  
  // Check for the specific content-type invariant error
  const isContentTypeError = error?.message?.includes("content-type header");

  return (
    <div className="min-h-svh flex items-center justify-center bg-background p-4">
      <div className="max-w-md w-full text-center">
        <LockSimple className="size-10 text-destructive mx-auto mb-3" />
        <h1 className="text-lg font-semibold">
          {isConfigError ? "Configuration Error" : "Session could not be loaded"}
        </h1>
        <p className="text-sm text-muted-foreground mt-2">
          {isConfigError
            ? "The application is not properly configured. Please check your environment variables."
            : isContentTypeError
              ? "Connection to authentication service failed. Try clearing cookies or checking browser extensions."
              : "Check your connection and try again."}
        </p>
        {error?.message && (
          <p className="text-xs text-muted-foreground/70 mt-3 px-4 py-2 bg-muted rounded font-mono">
            {error.message}
          </p>
        )}
        {isContentTypeError && (
          <div className="text-xs text-muted-foreground/70 mt-2 px-4 py-2 bg-muted/50 rounded">
            <p className="font-semibold mb-1">Troubleshooting tips:</p>
            <ul className="text-left list-disc list-inside space-y-1">
              <li>Disable ad blockers or privacy extensions</li>
              <li>Clear browser cookies for localhost</li>
              <li>Try incognito/private browsing mode</li>
              <li>Check browser console (F12) for CORS errors</li>
            </ul>
            <p className="mt-2 font-mono text-[10px] opacity-70">
              Error: Supabase response missing Content-Type header. Usually caused by extensions or network issues.
            </p>
          </div>
        )}
        <button
          type="button"
          onClick={() => router.invalidate()}
          className={cn(
            "mt-4 inline-flex items-center justify-center rounded-md px-4 py-2",
            "bg-primary text-primary-foreground text-sm font-medium",
            "hover:bg-primary/90 transition-colors",
          )}
        >
          Try again
        </button>
        {isConfigError && (
          <p className="text-xs text-muted-foreground mt-4">
            Make sure <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> are set
            in your <code>.env.local</code> file.
          </p>
        )}
      </div>
    </div>
  );
}

// Not found component for 404s
export function NotFoundComponent() {
  const router = useRouter();

  return (
    <div className="min-h-svh flex items-center justify-center bg-background p-4">
      <div className="max-w-sm w-full text-center">
        <h1 className="text-xl font-semibold">Page not found</h1>
        <p className="text-sm text-muted-foreground mt-2">
          The page you&apos;re looking for doesn&apos;t exist.
        </p>
        <button
          type="button"
          onClick={() => router.navigate({ to: "/dashboard" as any, search: {} as any } as any)}
          className={cn(
            "mt-4 inline-flex items-center justify-center rounded-md px-4 py-2",
            "bg-primary text-primary-foreground text-sm font-medium",
            "hover:bg-primary/90 transition-colors",
          )}
        >
          Go to dashboard
        </button>
      </div>
    </div>
  );
}

interface RouteErrorCardProps {
  error: Error;
  title?: string;
}

// In-page error card for route-specific errors
export function RouteErrorCard({ error, title = "Error loading content" }: RouteErrorCardProps) {
  const router = useRouter();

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
  );
}
