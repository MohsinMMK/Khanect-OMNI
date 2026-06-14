// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/maternity/pharmacy")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Pharmacy"} description={"Maternity domain."} />
      </PageSurface>
  ),
});
