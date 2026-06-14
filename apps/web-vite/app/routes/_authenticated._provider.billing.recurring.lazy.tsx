// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/billing/recurring")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Invoice Automation"} description={"Recurring, package billing, auto-send."} />
      </PageSurface>
  ),
});
