// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/cafeteria/event-catering")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Event Catering"} description={"Special event catering management."} />
      </PageSurface>
  ),
});
