// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/hr/deductions")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Payroll Deductions</h1>
      <p className="text-muted-foreground mt-2">Salary deductions and contributions.</p>
    </div>
  ),
});
