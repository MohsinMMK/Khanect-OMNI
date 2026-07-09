import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@khanect/ui";
import { ArrowRight } from "@/components/icons/hugeicons";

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
    <div className="flex flex-col gap-6 p-6 text-center md:p-8">
      <div>
        <p className="mb-1 text-sm text-muted-foreground">Account status</p>
        <h1 className="font-heading text-2xl font-medium tracking-tight text-foreground">
          Account inactive
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {reasonText[search.reason ?? ""] ?? "Your account is currently inactive."}
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          If you believe this is an error, contact your hospital administrator or Khanect support.
        </p>
      </div>
      <Button className="w-full" render={<Link to="/login" />}>
        Return to login
        <ArrowRight data-icon="inline-end" />
      </Button>
    </div>
  );
}
