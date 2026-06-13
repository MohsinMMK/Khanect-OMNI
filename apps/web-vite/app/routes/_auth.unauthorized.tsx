import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "@/components/icons/hugeicons";

export const Route = createFileRoute("/_auth/unauthorized")({
  component: UnauthorizedPage,
});

function UnauthorizedPage() {
  const search = Route.useSearch() as { reason?: string; action?: string };

  return (
    <div className="flex flex-col gap-6 p-6 text-center md:p-8">
      <p className="font-mono text-xs uppercase tracking-[0.12em] text-[#75758a]">Access control</p>
      <h1 className="text-4xl leading-none tracking-[-0.035em] text-black">Access denied</h1>
      <p className="text-sm leading-6 text-[#5f5f68]">
        You don&apos;t have permission to access this resource.
      </p>
      {search.reason ? (
        <p className="rounded-2xl bg-[#eeece7] px-4 py-3 text-sm leading-6 text-[#5f5f68]">
          Reason: {search.reason}
          {search.action && ` (action: ${search.action})`}
        </p>
      ) : null}
      <Link
        to="/"
        className="inline-flex items-center justify-center gap-2 rounded-full bg-[#17171c] px-5 py-3 text-sm font-medium text-white"
      >
        Go to website
        <ArrowRight className="size-4" />
      </Link>
    </div>
  );
}
