// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/patient-financing/lenders")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Lenders"} description={"Financing lenders and partners."} />
      </PageSurface>
  ),
});
