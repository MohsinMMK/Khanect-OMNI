// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/mental-health/ect-scheduling")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Ect scheduling"} description={"Mental health domain."} />
      </PageSurface>
  ),
});
