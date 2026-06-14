import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

export const Route = createLazyFileRoute("/_authenticated/_provider/supply-chain/expiry")({
  component: ExpiryPage,
  pendingComponent: ContentSkeleton,
});

function ExpiryPage() {
  return (
    <PageSurface>
      <PageHeader title={"Expiry"} description={"Supply chain management."} />
    </PageSurface>
  );
}
