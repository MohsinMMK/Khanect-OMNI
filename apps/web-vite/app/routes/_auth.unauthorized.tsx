import { createFileRoute, Link } from "@tanstack/react-router";
import { Alert, AlertDescription, Button } from "@khanect/ui";
import { ArrowRightIcon, ShieldAlertIcon } from "lucide-react";
import { AuthCard } from "../components/auth/AuthCard";

export const Route = createFileRoute("/_auth/unauthorized")({
  component: UnauthorizedPage,
});

function UnauthorizedPage() {
  const search = Route.useSearch() as { reason?: string; action?: string };

  return (
    <AuthCard
      title="Access denied"
      description="You don't have permission to access this resource."
    >
      <div className="flex flex-col gap-4">
        {search.reason ? (
          <Alert>
            <ShieldAlertIcon />
            <AlertDescription>
              Reason: {search.reason}
              {search.action && ` (action: ${search.action})`}
            </AlertDescription>
          </Alert>
        ) : null}
        <Button className="w-full" render={<Link to="/" />}>
          Go to website
          <ArrowRightIcon data-icon="inline-end" />
        </Button>
      </div>
    </AuthCard>
  );
}
