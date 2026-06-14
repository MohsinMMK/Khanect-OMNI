// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/quality/medication")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Medication Safety"} description={"Track medication safety metrics."} />
      </PageSurface>
  ),
});
