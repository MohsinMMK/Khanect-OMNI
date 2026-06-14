// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/pharma/interactions")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Drug Interactions"} description={"Interaction database and alerts."} />
      </PageSurface>
  ),
});
