// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/quality/infection")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Infection Control"} description={"Monitor and control infections."} />
      </PageSurface>
  ),
});
