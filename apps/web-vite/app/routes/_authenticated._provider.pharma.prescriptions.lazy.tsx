// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/pharma/prescriptions")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Prescriptions</h1>
      <p className="text-muted-foreground mt-2">ePrescribe, pharmacy queue, dispensing.</p>
    </div>
  ),
});
