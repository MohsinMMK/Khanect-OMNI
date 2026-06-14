// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/emr/clinical-notes")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Clinical Notes"} description={"Manage clinical notes and documentation."} />
      </PageSurface>
  ),
});
