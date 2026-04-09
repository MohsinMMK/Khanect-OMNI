import { createFileRoute, Link } from "@tanstack/react-router";
import { buttonVariants } from "@khanect/ui";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@khanect/ui";

export const Route = createFileRoute("/_auth/unauthorized")({
  component: UnauthorizedPage,
});

function UnauthorizedPage() {
  const search = Route.useSearch() as { reason?: string; action?: string };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md text-center">
        <CardHeader className="gap-2">
          <CardTitle className="text-2xl">Access Denied</CardTitle>
          <CardDescription>You don&apos;t have permission to access this resource.</CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          {search.reason ? (
            <p>
              Reason: {search.reason}
              {search.action && ` (action: ${search.action})`}
            </p>
          ) : null}
        </CardContent>
        <CardFooter className="justify-center">
          <Link to="/" className={buttonVariants({ variant: "outline" })}>
            Go to Dashboard
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
