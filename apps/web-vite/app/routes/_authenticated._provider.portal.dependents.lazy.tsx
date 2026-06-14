// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/portal/dependents")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Dependents"} description={"Patient dependent management."} />
      </PageSurface>
  ),
});
