import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

export const Route = createLazyFileRoute("/_authenticated/_provider/supply-chain/audits")({
  component: AuditsPage,
  pendingComponent: ContentSkeleton,
});

function AuditsPage() {
  return (
    <PageSurface>
      <PageHeader title={"Audits"} description={"Supply chain management."} />
    </PageSurface>
  );
}
