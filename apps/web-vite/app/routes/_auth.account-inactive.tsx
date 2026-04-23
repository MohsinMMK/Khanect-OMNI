import { createFileRoute, Link } from "@tanstack/react-router";
import { buttonVariants } from "@khanect/ui";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@khanect/ui";

export const Route = createFileRoute("/_auth/account-inactive")({
  component: AccountInactivePage,
});

function AccountInactivePage() {
  const search = Route.useSearch() as { reason?: string };

  const reasonText: Record<string, string> = {
    revoked: "Your account access has been revoked by an administrator.",
    suspended: "Your account has been suspended. Please contact support for assistance.",
    inactive: "Your account is inactive. Please contact your administrator to reactivate it.",
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md text-center">
        <CardHeader className="gap-2">
          <CardTitle className="text-2xl">Account Inactive</CardTitle>
          <CardDescription>
            {reasonText[search.reason ?? ""] ?? "Your account is currently inactive."}
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          <p>
            If you believe this is an error, please contact your hospital administrator or Khanect
            support.
          </p>
        </CardContent>
        <CardFooter className="justify-center">
          <Link to="/login" className={buttonVariants({ variant: "outline" })}>
            Return to Login
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
