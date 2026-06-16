import { createFileRoute, notFound } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
import { listProviderPlaceholdersServerFn } from "../lib/server-fns/placeholders";

function ComingSoonPlaceholder() {
  return (
    <PageSurface>
      <PageHeader
        title="Coming soon"
        description="This module is not part of the current release."
      />
    </PageSurface>
  );
}

/**
 * Provider catch-all placeholder route.
 *
 * Follows the official TanStack Router data-loading pattern
 * (https://tanstack.com/router/latest/docs/guide/data-loading):
 * `loader` fetches the catalog from a server function, returns the
 * matching entry, or `throw notFound()` to surface the
 * `notFoundComponent`. Real routes (e.g. `_provider.provider_.dashboard`)
 * still take precedence and bypass this fallback.
 *
 * The catalog is server-only — no client bundle hit.
 */
export const Route = createFileRoute("/_authenticated/_provider/$category/$feature")({
  loader: async ({ params }) => {
    const catalog = await listProviderPlaceholdersServerFn();
    const entry = catalog[`${params.category}/${params.feature}`];
    if (!entry) throw notFound();
    return entry;
  },
  notFoundComponent: ComingSoonPlaceholder,
});
