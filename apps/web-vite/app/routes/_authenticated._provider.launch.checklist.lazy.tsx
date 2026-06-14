// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/launch/checklist")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Pilot Checklist"} description={"Launch readiness tracker."} />
      </PageSurface>
  ),
});
