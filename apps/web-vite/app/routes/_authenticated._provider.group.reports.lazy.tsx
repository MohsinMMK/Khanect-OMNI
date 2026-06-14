// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/group/reports")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Group Reports"} description={"Centralized dashboard, consolidated P&L."} />
      </PageSurface>
  ),
});
