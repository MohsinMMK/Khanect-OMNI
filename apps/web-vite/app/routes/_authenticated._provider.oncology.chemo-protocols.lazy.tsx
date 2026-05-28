// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/oncology/chemo-protocols")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Chemo protocols</h1>
      <p className="text-muted-foreground mt-2">Oncology domain.</p>
    </div>
  ),
});
