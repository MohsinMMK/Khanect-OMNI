// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/emr/encounter-summaries")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Encounter Summaries"} description={"View and manage patient encounter summaries."} />
      </PageSurface>
  ),
});
