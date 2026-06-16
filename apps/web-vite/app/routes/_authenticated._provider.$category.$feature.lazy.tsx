import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

function humanizeSegment(value: string) {
  return value
    .split("-")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function ProviderPlaceholderRoutePage() {
  const { category, feature } = Route.useParams();
  const entry = Route.useLoaderData();
  const title = entry?.title ?? humanizeSegment(feature);
  const description = entry?.description ?? `${humanizeSegment(category)} module.`;

  return (
    <PageSurface>
      <PageHeader title={title} description={description} />
    </PageSurface>
  );
}

export const Route = createLazyFileRoute("/_authenticated/_provider/$category/$feature")({
  component: ProviderPlaceholderRoutePage,
});
