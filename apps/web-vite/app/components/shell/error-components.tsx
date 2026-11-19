import { useEffect } from "react";
import { useRouter } from "@tanstack/react-router";
import { CircleAlertIcon, CircleXIcon, LockKeyholeIcon } from "lucide-react";
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@khanect/ui";
import {
  getErrorMessage,
  isRecoverableAuthError,
  isServerFnTransportError,
  isSupabaseConfigError,
} from "../../lib/auth/error-classification";

/**
 * Error boundary components for TanStack Router.
 *
 * RootErrorComponent: Full-page fallback for unrecoverable errors.
 * AuthErrorComponent: Session resolution failures.
 * RouteErrorCard: In-page error within shell chrome.
 */

/** Full-page error layout: a centred coss Empty (p-empty-1) on the page background. */
function FullPageEmpty({
  icon,
  title,
  children,
  actions,
}: {
  icon?: React.ReactNode;
  title: string;
  children?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-svh items-center justify-center bg-background p-4">
      <Empty className="max-w-md">
        <EmptyHeader>
          {icon ? <EmptyMedia variant="icon">{icon}</EmptyMedia> : null}
          <EmptyTitle role="heading" aria-level={1}>
            {title}
          </EmptyTitle>
          {children}
        </EmptyHeader>
        {actions ? <EmptyContent>{actions}</EmptyContent> : null}
      </Empty>
    </div>
  );
}

// Generate a correlation ID for error tracking
function generateCorrelationId(): string {
  return `err_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

interface RootErrorComponentProps {
  error?: unknown;
  reset?: () => void;
}

// Global fallback for __root.tsx - catches unrecoverable errors
export function RootErrorComponent(_props: RootErrorComponentProps) {
  const correlationId = generateCorrelationId();

  return (
    <FullPageEmpty
      icon={<CircleAlertIcon aria-hidden="true" className="text-destructive" />}
      title="Something went wrong"
      actions={<Button onClick={() => window.location.reload()}>Reload page</Button>}
    >
      <EmptyDescription>
        An unexpected error occurred. Reload the page or contact support.
      </EmptyDescription>
      <EmptyDescription>ID: {correlationId}</EmptyDescription>
    </FullPageEmpty>
  );
}

// Auth error component for _authenticated.tsx
interface AuthErrorComponentProps {
  error?: unknown;
}

export function AuthErrorComponent({ error }: AuthErrorComponentProps) {
  const router = useRouter();
  // SafeMessage: the raw error text is a development aid only; production shows the fixed copy.
  const errorMessage = import.meta.env.DEV ? getErrorMessage(error) : "";
  const isConfigError = isSupabaseConfigError(error);
  const isTransportError = isServerFnTransportError(error);
  const shouldRedirectToLogin = !isConfigError && isRecoverableAuthError(error);

  useEffect(() => {
    if (!shouldRedirectToLogin) {
      return;
    }

    void router.navigate({ to: "/login" });
  }, [router, shouldRedirectToLogin]);

  if (shouldRedirectToLogin) {
    return (
      <FullPageEmpty
        icon={<LockKeyholeIcon aria-hidden="true" className="text-destructive" />}
        title="Redirecting to login"
      >
        <EmptyDescription>
          Your session could not be restored. Sending you to the sign-in page.
        </EmptyDescription>
      </FullPageEmpty>
    );
  }

  const errorContent = isConfigError
    ? {
        title: "Configuration Error",
        message:
          "The application is not properly configured. Please check your environment variables.",
      }
    : isTransportError
      ? {
          title: "Page data could not be loaded",
          message:
            "The app reached the page, but a server-function request failed. Reload after the dev server is healthy.",
        }
      : { title: "Session could not be loaded", message: "Check your connection and try again." };

  return (
    <FullPageEmpty
      icon={<LockKeyholeIcon aria-hidden="true" className="text-destructive" />}
      title={errorContent.title}
      actions={
        <>
          <Button onClick={() => router.invalidate()}>Try again</Button>
          {isConfigError && (
            <EmptyDescription>
              Make sure <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> are
              set in your <code>.env.local</code> file.
            </EmptyDescription>
          )}
        </>
      }
    >
      <EmptyDescription>{errorContent.message}</EmptyDescription>
      {errorMessage && (
        <Alert className="mt-2 text-start">
          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>
      )}
    </FullPageEmpty>
  );
}

// Not found component for 404s
export function NotFoundComponent() {
  const router = useRouter();

  return (
    <FullPageEmpty
      title="Page not found"
      actions={<Button onClick={() => router.navigate({ to: "/dashboard" })}>Go to dashboard</Button>}
    >
      <EmptyDescription>The page you&apos;re looking for doesn&apos;t exist.</EmptyDescription>
    </FullPageEmpty>
  );
}

interface RouteErrorCardProps {
  /** The router's error. Never shown: its text can carry server internals (SafeMessage). */
  error: unknown;
  title?: string;
}

// In-page error card for route-specific errors
export function RouteErrorCard({ title = "Error loading content" }: RouteErrorCardProps) {
  const router = useRouter();

  return (
    <Alert variant="error">
      <CircleXIcon aria-hidden="true" />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>Refresh the page or try again later.</AlertDescription>
      <AlertAction>
        <Button size="xs" variant="outline" onClick={() => router.history.back()}>
          Go back
        </Button>
      </AlertAction>
    </Alert>
  );
}
