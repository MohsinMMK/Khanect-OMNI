// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/ambulance/dispatch")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Dispatch"} description={"Ambulance dispatch center."} />
      </PageSurface>
  ),
});
