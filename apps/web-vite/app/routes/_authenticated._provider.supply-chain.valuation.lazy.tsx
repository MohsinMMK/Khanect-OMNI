import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";

export const Route = createLazyFileRoute("/_authenticated/_provider/supply-chain/valuation")({
  component: ValuationPage,
  pendingComponent: ContentSkeleton,
});

function ValuationPage() {
  return (
    <div className="p-4">
      <h1 className="text-2xl font-semibold">Valuation</h1>
      <p className="text-muted-foreground">Supply chain management.</p>
    </div>
  );
}
