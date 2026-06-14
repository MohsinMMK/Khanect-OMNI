// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/emergency/medico-legal")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Medico-Legal"} description={"Handle medico-legal cases and documentation."} />
      </PageSurface>
  ),
});
