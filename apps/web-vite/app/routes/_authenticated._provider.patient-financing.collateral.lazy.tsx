// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/patient-financing/collateral")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Collateral"} description={"Collateral and security tracking."} />
      </PageSurface>
  ),
});
