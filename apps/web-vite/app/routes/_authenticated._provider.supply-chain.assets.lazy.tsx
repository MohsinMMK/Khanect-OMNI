import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

export const Route = createLazyFileRoute("/_authenticated/_provider/supply-chain/assets")({
  component: AssetsPage,
  pendingComponent: ContentSkeleton,
});

function AssetsPage() {
  return (
    <PageSurface>
      <PageHeader title={"Assets"} description={"Supply chain management."} />
    </PageSurface>
  );
}
