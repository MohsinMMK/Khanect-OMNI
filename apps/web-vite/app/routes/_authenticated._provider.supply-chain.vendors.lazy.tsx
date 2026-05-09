import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";

export const Route = createLazyFileRoute("/_authenticated/_provider/supply-chain/vendors")({
  component: VendorsPage,
  pendingComponent: ContentSkeleton,
});

function VendorsPage() {
  return (
    <div className="p-4">
      <h1 className="text-2xl font-semibold">Vendors</h1>
      <p className="text-muted-foreground">Supply chain management.</p>
    </div>
  );
}
