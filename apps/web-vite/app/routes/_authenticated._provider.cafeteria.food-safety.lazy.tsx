// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/cafeteria/food-safety")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Food Safety"} description={"Food safety audits and checks."} />
      </PageSurface>
  ),
});
