import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";

export const Route = createLazyFileRoute("/_authenticated/_provider/supply-chain/indent")({
  component: IndentPage,
  pendingComponent: ContentSkeleton,
});

function IndentPage() {
  return (
    <div className="p-4">
      <h1 className="text-2xl font-semibold">Indent</h1>
      <p className="text-muted-foreground">Supply chain management.</p>
    </div>
  );
}
