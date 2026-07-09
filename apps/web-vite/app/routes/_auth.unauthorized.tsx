import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@khanect/ui";
import { ArrowRight } from "@/components/icons/hugeicons";

export const Route = createFileRoute("/_auth/unauthorized")({
  component: UnauthorizedPage,
});

function UnauthorizedPage() {
  const search = Route.useSearch() as { reason?: string; action?: string };

  return (
    <div className="flex flex-col gap-6 p-6 text-center md:p-8">
      <div>
        <p className="mb-1 text-sm text-muted-foreground">Access control</p>
        <h1 className="font-heading text-2xl font-medium tracking-tight text-foreground">
          Access denied
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          You don&apos;t have permission to access this resource.
        </p>
      </div>
      {search.reason ? (
        <p className="rounded-lg border border-border bg-muted px-4 py-3 text-sm text-muted-foreground">
          Reason: {search.reason}
          {search.action && ` (action: ${search.action})`}
        </p>
      ) : null}
      <Button className="w-full" render={<Link to="/" />}>
        Go to website
        <ArrowRight data-icon="inline-end" />
      </Button>
    </div>
  );
}
