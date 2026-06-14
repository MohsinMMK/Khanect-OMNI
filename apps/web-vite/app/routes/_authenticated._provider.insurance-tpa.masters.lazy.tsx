// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/insurance-tpa/masters")({
  component: () => (
    <PageSurface>
        <PageHeader title={"TPA Masters"} description={"TPA master data and agreements."} />
      </PageSurface>
  ),
});
