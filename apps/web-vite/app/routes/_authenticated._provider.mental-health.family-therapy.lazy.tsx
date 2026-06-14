// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/mental-health/family-therapy")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Family therapy"} description={"Mental health domain."} />
      </PageSurface>
  ),
});
