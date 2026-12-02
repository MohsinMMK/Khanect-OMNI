import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@khanect/ui";
import { ArrowRightIcon } from "lucide-react";
import { AuthCard } from "../components/auth/AuthCard";

export const Route = createFileRoute("/_auth/account-inactive")({
  component: AccountInactivePage,
});

const reasonText: Record<string, string> = {
  revoked: "Your account access has been revoked by an administrator.",
  suspended: "Your account has been suspended. Please contact support for assistance.",
  inactive: "Your account is inactive. Please contact your administrator to reactivate it.",
};

function AccountInactivePage() {
  const search = Route.useSearch() as { reason?: string };

  return (
    <AuthCard
      title="Account inactive"
      description={reasonText[search.reason ?? ""] ?? "Your account is currently inactive."}
    >
      <div className="flex flex-col gap-4">
        <p className="text-muted-foreground text-sm/normal">
          If you believe this is an error, contact your hospital administrator or Khanect support.
        </p>
        <Button className="w-full" render={<Link to="/login" />}>
          Return to login
          <ArrowRightIcon data-icon="inline-end" />
        </Button>
      </div>
    </AuthCard>
  );
}
