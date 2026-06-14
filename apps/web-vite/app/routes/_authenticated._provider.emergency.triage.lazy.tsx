// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/emergency/triage")({
  component: () => (
    <PageSurface>
        <PageHeader title={"ER Triage"} description={"Triage patients in the emergency department."} />
      </PageSurface>
  ),
});
