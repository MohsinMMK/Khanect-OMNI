import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

export const Route = createLazyFileRoute("/_authenticated/_provider/supply-chain/indent")({
  component: IndentPage,
  pendingComponent: ContentSkeleton,
});

function IndentPage() {
  return (
    <PageSurface>
      <PageHeader title={"Indent"} description={"Supply chain management."} />
    </PageSurface>
  );
}
