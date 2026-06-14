// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/maternity/high-risk")({
  component: () => (
    <PageSurface>
        <PageHeader title={"High risk"} description={"Maternity domain."} />
      </PageSurface>
  ),
});
