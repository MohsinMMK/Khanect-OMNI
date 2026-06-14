import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

export const Route = createLazyFileRoute("/_authenticated/_provider/supply-chain/receipt")({
  component: ReceiptPage,
  pendingComponent: ContentSkeleton,
});

function ReceiptPage() {
  return (
    <PageSurface>
      <PageHeader title={"Receipt"} description={"Supply chain management."} />
    </PageSurface>
  );
}
