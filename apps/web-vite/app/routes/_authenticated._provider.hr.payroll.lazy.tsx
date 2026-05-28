// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/hr/payroll")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Payroll</h1>
      <p className="text-muted-foreground mt-2">Payroll runs and salary processing.</p>
    </div>
  ),
});
