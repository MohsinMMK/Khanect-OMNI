// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/billing/tax")({
  component: () => (
    <PageSurface>
        <PageHeader title={"GST/Tax Compliance"} description={"Tax calculation, invoice formatting."} />
      </PageSurface>
  ),
});
