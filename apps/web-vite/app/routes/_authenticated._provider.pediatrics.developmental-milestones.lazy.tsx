// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute(
  "/_authenticated/_provider/pediatrics/developmental-milestones",
)({
  component: () => (
    <PageSurface>
        <PageHeader title={"Developmental milestones"} description={"Pediatrics domain."} />
      </PageSurface>
  ),
});
