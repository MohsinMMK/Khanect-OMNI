// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/hr/employees")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Employees</h1>
      <p className="text-muted-foreground mt-2">Staff directory and employee master.</p>
    </div>
  ),
});
