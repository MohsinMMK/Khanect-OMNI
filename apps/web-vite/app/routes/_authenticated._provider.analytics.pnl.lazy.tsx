// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/analytics/pnl")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Department P&L"} description={"Profit and loss by department."} />
      </PageSurface>
  ),
});
