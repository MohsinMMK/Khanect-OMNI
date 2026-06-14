import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

export const Route = createLazyFileRoute("/_authenticated/_provider/supply-chain/valuation")({
  component: ValuationPage,
  pendingComponent: ContentSkeleton,
});

function ValuationPage() {
  return (
    <PageSurface>
      <PageHeader title={"Valuation"} description={"Supply chain management."} />
    </PageSurface>
  );
}
