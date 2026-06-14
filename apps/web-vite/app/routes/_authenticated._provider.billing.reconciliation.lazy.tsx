// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/billing/reconciliation")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Billing Reconciliation"} description={"TPA vs internal, settlement tracking."} />
      </PageSurface>
  ),
});
