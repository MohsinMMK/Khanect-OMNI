// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/operations/transfers")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Stock Transfers"} description={"Inter-hospital stock transfers."} />
      </PageSurface>
  ),
});
