// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/maternity/newborn-screening")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Newborn screening"} description={"Maternity domain."} />
      </PageSurface>
  ),
});
