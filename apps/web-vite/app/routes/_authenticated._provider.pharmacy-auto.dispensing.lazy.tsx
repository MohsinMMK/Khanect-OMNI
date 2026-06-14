// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/pharmacy-auto/dispensing")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Automated Dispensing"} description={"Pharmacy automation dispensing logs."} />
      </PageSurface>
  ),
});
