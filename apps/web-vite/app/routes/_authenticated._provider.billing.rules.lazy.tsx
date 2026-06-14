// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/billing/rules")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Billing Rules"} description={"Charge master, auto-coding, tariff."} />
      </PageSurface>
  ),
});
